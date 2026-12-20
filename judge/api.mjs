import { createHmac, randomUUID, randomBytes, timingSafeEqual } from 'node:crypto';
import { QueueEvents } from 'bullmq';
import { getProblemDecoding } from './problem-decoding.mjs';
import { catalogBySlug, fallbackCatalog, publicStarters } from './public-catalog.mjs';
import { connection, db, enqueue, queue, queueName, readObject, transaction } from './services.mjs';

const signingKey = process.env.SESSION_SECRET || randomBytes(32);
const idPattern = '[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}';
const tokenPattern = new RegExp(`^(${idPattern})\\.([a-f0-9]{64})$`);
const sign = id => createHmac('sha256', signingKey).update(id).digest('hex');
const cookieName = 'place_session';
const submissionFields = 'id,status,verdict,current_case,total_cases,execution_time_ms,output,language,created_at';
const runEvents = new QueueEvents(queueName,{connection:{...connection,maxRetriesPerRequest:null}});
runEvents.on('error',error=>console.error('Runner event stream:',error.message));
let runnerHealthCache = {checkedAt:0,value:null,promise:null};

function json(res, status, payload) {
  res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff' });
  res.end(JSON.stringify(payload));
}
function httpError(status, message) { return Object.assign(new Error(message),{status}); }

function session(req,res) {
  const stored = req.headers.cookie?.split(';').map(value => value.trim()).find(value => value.startsWith(cookieName+'='));
  const token = stored?.slice(cookieName.length+1).match(tokenPattern);
  if (token && timingSafeEqual(Buffer.from(token[2],'hex'),Buffer.from(sign(token[1]),'hex'))) return token[1];
  const id = randomUUID();
  res.setHeader('Set-Cookie',`${cookieName}=${id}.${sign(id)}; HttpOnly; SameSite=Strict; Path=/${process.env.COOKIE_SECURE === '1' ? '; Secure' : ''}`);
  return id;
}
async function parse(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw httpError(415,'Send application/json.');
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn:false })) {
    size += chunk.length;
    if (size > 160000) {
      req.resume();
      throw httpError(413,'Submission request is too large.');
    }
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString());
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    throw httpError(400,'Send a JSON object.');
  }
}

async function runPreview(req,res) {
  if (req.headers['sec-fetch-site'] === 'cross-site') throw httpError(403,'Use the Place AI practice workspace.');
  const { language,code,input } = await parse(req);
  if (!['c','cpp'].includes(language) || typeof code !== 'string' || !code.trim() || Buffer.byteLength(code) > 16000
      || typeof input !== 'string' || Buffer.byteLength(input) > 5000) {
    throw httpError(400,'Choose C or C++ and enter up to 16 KB of code and 5 KB of input.');
  }
  const user = session(req,res);
  const redis = await queue.client;
  const rateKey = `place-ai:runner-rate:${user}:${Math.floor(Date.now()/60000)}`;
  const rate = await redis.incr(rateKey);
  if (rate === 1) await redis.expire(rateKey,120);
  if (rate > 12) throw httpError(429,'You have reached the run limit. Wait a minute before trying again.');
  const activeKey = `place-ai:runner-active:${user}`;
  const active = await redis.incr(activeKey);
  if (active === 1) await redis.expire(activeKey,60);
  if (active > 3) {
    await redis.decr(activeKey);
    throw httpError(429,'Wait for your existing runs before starting more.');
  }
  try {
    await runEvents.waitUntilReady();
    const job = await queue.add('sandbox-run',{language,code,input},{
      jobId:'sandbox-'+randomUUID(),attempts:1,
      removeOnComplete:{age:60,count:100},removeOnFail:{age:60,count:100},
    });
    try {
      return json(res,200,await job.waitUntilFinished(runEvents,30000));
    } catch {
      throw httpError(503,'Docker execution is temporarily unavailable. Check the runner health and try again.');
    }
  } finally {
    await redis.decr(activeKey).catch(()=>{});
  }
}

function checkDatabase() {
  return new Promise(resolve => {
    let settled = false;
    const finish = value => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(false),1500);
    db.query('SELECT 1').then(()=>finish(true),()=>finish(false));
  });
}

async function getRunnerHealth() {
  const now = Date.now();
  if (runnerHealthCache.value && now-runnerHealthCache.checkedAt < 5000) return runnerHealthCache.value;
  if (runnerHealthCache.promise) return runnerHealthCache.promise;
  runnerHealthCache.promise = (async () => {
    const [database,runner] = await Promise.allSettled([
      checkDatabase(),
      Promise.resolve(queue.client).then(client => client.get('place-ai:runner-health')),
    ]);
    let record = null;
    if (runner.status === 'fulfilled' && runner.value) {
      try { record = JSON.parse(runner.value); } catch {}
    }
    const workerAvailable = Boolean(record?.worker && Number.isFinite(record.updatedAt)
      && Date.now() - record.updatedAt < 20000);
    const dockerAvailable = Boolean(workerAvailable && record.dockerAvailable);
    const judgeImageAvailable = Boolean(workerAvailable && record.judgeImageAvailable);
    return {
      available:database.status === 'fulfilled' && database.value && workerAvailable && dockerAvailable && judgeImageAvailable,
      apiAvailable:database.status === 'fulfilled' && database.value,
      workerAvailable,
      dockerAvailable,
      judgeImageAvailable,
      architecture:dockerAvailable ? record.architecture : null,
    };
  })();
  try {
    const value = await runnerHealthCache.promise;
    runnerHealthCache = {checkedAt:Date.now(),value,promise:null};
    return value;
  } catch (error) {
    runnerHealthCache.promise = null;
    throw error;
  }
}

async function submit(req,res) {
  if (req.headers['sec-fetch-site'] === 'cross-site') throw httpError(403,'Use the Place AI contest workspace.');
  const { slug,language,code,customInput,contest } = await parse(req);
  if (typeof slug !== 'string' || !['c','cpp','python'].includes(language) || typeof code !== 'string'
      || !code.trim() || Buffer.byteLength(code) > 32768
      || (customInput !== undefined && (typeof customInput !== 'string' || Buffer.byteLength(customInput) > 16384))
      || (contest !== undefined && typeof contest !== 'string')) throw httpError(400,'Choose a language and enter up to 32 KB of code and 16 KB of custom input.');
  const user = session(req,res);
  const id = randomUUID();
  await transaction(async client => {
    const { rows:[problem] } = await client.query('SELECT id,kind FROM problems WHERE slug=$1',[slug]);
    if (!problem) throw httpError(404,'Problem not found.');
    if (problem.kind === 'decode' && contest) {
      throw httpError(400,'Open Decode challenges in the practice workspace.');
    }
    let contestId = null;
    if (contest && customInput === undefined) {
      const { rows:[result] } = await client.query(`SELECT c.id FROM contests c JOIN contest_problems p ON p.contest_id=c.id
        WHERE c.slug=$1 AND p.problem_id=$2 AND now()>=c.start_time AND now()<c.end_time`,[contest,problem.id]);
      if (!result) throw httpError(409,'This problem is not accepting submissions for that contest.');
      contestId = result.id;
    }
    await client.query('INSERT INTO users(id,username) VALUES ($1,$2) ON CONFLICT (id) DO NOTHING',[user,`student-${user.replaceAll('-','')}`]);
    await client.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[user]);
    const { rows:[usage] } = await client.query(`SELECT count(*) FILTER (WHERE verdict IS NULL)::int AS pending,count(*)::int AS recent
      FROM submissions WHERE user_id=$1 AND (verdict IS NULL OR created_at>now()-interval '1 minute')`,[user]);
    if (usage.pending >= 3 || usage.recent >= 10) throw httpError(429,'Wait for your existing submissions before trying again.');
    await client.query(`INSERT INTO submissions(id,user_id,problem_id,contest_id,language,code,custom_input)
      VALUES ($1,$2,$3,$4,$5,$6,$7)`,[id,user,problem.id,contestId,language,code,customInput ?? null]);
  });
  // PostgreSQL remains the durable handoff if Redis is temporarily unavailable.
  void enqueue(id).catch(error => console.error('Delayed judge enqueue:',error.message));
  json(res,202,{id,status:'PENDING'});
}

const openStreams = new Map();
let totalStreams = 0;
async function stream(req,res,id) {
  const user = session(req,res);
  const load = async () => (await db.query(`SELECT ${submissionFields} FROM submissions WHERE id=$1 AND user_id=$2`,[id,user])).rows[0];
  const first = await load();
  if (!first) throw httpError(404,'Submission not found.');
  if ((openStreams.get(user) ?? 0) >= 4 || totalStreams >= 300) throw httpError(429,'Too many live verdict connections.');
  res.writeHead(200,{ 'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no' });
  res.flushHeaders();
  let prior = '';
  const send = row => {
    const value = JSON.stringify(row);
    if (value !== prior) {
      res.write(`data: ${value}\n\n`);
      prior = value;
    }
    if (row.verdict) res.end();
  };
  send(first);
  if (first.verdict) return;
  openStreams.set(user,(openStreams.get(user) ?? 0)+1);
  totalStreams++;
  let timer;
  let closed = false;
  const end = () => {
    closed = true;
    clearTimeout(timer);
    clearInterval(heartbeat);
    clearTimeout(expire);
    const remaining = openStreams.get(user)-1;
    if (remaining) openStreams.set(user,remaining);
    else openStreams.delete(user);
    totalStreams--;
  };
  const tick = async () => {
    try {
      const row = await load();
      if (closed) return;
      if (row) send(row);
      if (!row || row.verdict) res.end();
      else timer = setTimeout(tick,700);
    } catch {
      res.end();
    }
  };
  const heartbeat = setInterval(() => res.write(': keep-alive\n\n'),10000);
  const expire = setTimeout(() => res.end(),120000);
  timer = setTimeout(tick,700);
  res.once('close',end);
}

async function problemDetail(slug) {
  const { rows:[problem] } = await db.query('SELECT * FROM problems WHERE slug=$1',[slug]);
  if (!problem) throw httpError(404,'Problem not found.');
  const { rows:samples } = await db.query(`SELECT input_url,expected_output_url,explanation FROM test_cases WHERE problem_id=$1 AND is_sample ORDER BY ordinal`,[problem.id]);
  return { ...problem,samples:await Promise.all(samples.map(async item => ({
    input:await readObject(item.input_url),output:await readObject(item.expected_output_url),explanation:item.explanation,
  }))) };
}
async function contestDetail(slug) {
  const { rows:[contest] } = await db.query('SELECT * FROM contests WHERE slug=$1',[slug]);
  if (!contest) throw httpError(404,'Contest not found.');
  const [{ rows:problems }, { rows:standings }] = await Promise.all([
    db.query(`SELECT p.slug,p.title,p.difficulty FROM problems p JOIN contest_problems cp ON cp.problem_id=p.id
      WHERE cp.contest_id=$1 ORDER BY cp.ordinal`,[contest.id]),
    db.query(`SELECT row_number() OVER (ORDER BY score DESC,penalty_minutes ASC,user_id)::int AS rank,
      'Student '||substr(u.username,9,8) AS display_name,u.username AS entry_key,p.score,p.penalty_minutes
      FROM contest_participants p JOIN users u ON u.id=p.user_id WHERE contest_id=$1
      ORDER BY score DESC,penalty_minutes ASC,user_id LIMIT 100`,[contest.id]),
  ]);
  return { ...contest,problems,standings:standings.map(({ entry_key,...row }) => ({ ...row, key:sign(entry_key).slice(0,24) })) };
}

export async function handle(req,res,path) {
  try {
    const method = req.method;
    if (method === 'POST' && path === '/api/submissions') return await submit(req,res);
    if (method === 'POST' && path === '/api/runner/runs') return await runPreview(req,res);
    if (method !== 'GET') return json(res,405,{error:'Method not allowed.'});
    if (path === '/api/runner/health') return json(res,200,await getRunnerHealth());
    const slug = path.match(/^\/api\/problems\/([a-z0-9-]+)$/)?.[1];
    const contest = path.match(/^\/api\/contests\/([a-z0-9-]+)$/)?.[1];
    const streamId = path.match(new RegExp(`^/api/submissions/(${idPattern})/events$`))?.[1];
    if (streamId) return await stream(req,res,streamId);
    const sourceId = path.match(new RegExp(`^/api/submissions/(${idPattern})/source$`))?.[1];
    if (sourceId) {
      const user = session(req,res);
      const {rows:[source]} = await db.query(`SELECT code,language,verdict FROM submissions
        WHERE id=$1 AND user_id=$2 AND custom_input IS NULL AND verdict IS NOT NULL`,[sourceId,user]);
      if (!source) throw httpError(404,'Submission not found.');
      return json(res,200,source);
    }

    if (path === '/api/practice/activity') {
      const requested = new URL(req.url,'http://localhost').searchParams.get('timezone') ?? 'UTC';
      let timezone;
      try {
        // Use an IANA name with no numeric offset or SQL interpolation.
        if (requested.length > 64 || !/^[A-Za-z][A-Za-z0-9_+\/-]*$/.test(requested)) throw new Error();
        timezone = new Intl.DateTimeFormat('en',{timeZone:requested}).resolvedOptions().timeZone;
      } catch { throw httpError(400,'Use a valid IANA time zone.'); }
      const user = session(req,res);
      const {rows:[result]} = await db.query(`WITH bounds AS (
        SELECT (now() AT TIME ZONE $2)::date AS today,
          (date_trunc('week',now() AT TIME ZONE $2)::date - 77) AS first
      ), days AS (
        SELECT (s.created_at AT TIME ZONE $2)::date AS day, count(*)::int AS count
        FROM submissions s JOIN problems p ON p.id=s.problem_id
        WHERE s.user_id=$1 AND s.custom_input IS NULL AND s.contest_id IS NULL
          AND p.kind='practice' AND s.verdict IN ('AC','WA','CE','RE','TLE','MLE')
        GROUP BY 1
      ), ranked AS (
        SELECT day, row_number() OVER (ORDER BY day DESC)::int - 1 AS distance
        FROM days WHERE day <= (SELECT today FROM bounds)
      )
      SELECT today::text AS today,
        COALESCE((SELECT json_agg(json_build_object('date',day::text,'count',count) ORDER BY day)
          FROM days WHERE day BETWEEN first AND today),'[]'::json) AS activity,
        (SELECT count(*)::int FROM ranked
          WHERE day + distance = (SELECT max(day) FROM ranked)
          AND (SELECT max(day) FROM ranked) >= today - 1) AS streak
      FROM bounds`,[user,timezone]);
      return json(res,200,result);
    }

    if (path === '/api/evidence/arena') {
      const user = session(req,res);
      const { rows:[metrics] } = await db.query(`SELECT count(DISTINCT problem_id) FILTER (WHERE verdict='AC' AND p.kind='practice')::int AS solved,
        count(DISTINCT problem_id) FILTER (WHERE verdict='AC' AND p.kind='decode')::int AS decoded,
        count(DISTINCT problem_id) FILTER (WHERE verdict='AC' AND p.kind='decode' AND p.difficulty='Easy')::int AS decoded_easy,
        count(DISTINCT problem_id) FILTER (WHERE verdict='AC' AND p.kind='decode' AND p.difficulty='Medium')::int AS decoded_medium,
        count(DISTINCT problem_id) FILTER (WHERE verdict='AC' AND p.kind='decode' AND p.difficulty='Hard')::int AS decoded_hard,
        (SELECT count(*)::int FROM problems WHERE kind='decode') AS decode_total,
        count(DISTINCT problem_id) FILTER (WHERE verdict='AC' AND language='python')::int AS python,
        count(DISTINCT problem_id) FILTER (WHERE verdict='AC' AND language='cpp')::int AS cpp,
        count(DISTINCT problem_id) FILTER (WHERE verdict='AC' AND language='c')::int AS c,
        count(*) FILTER (WHERE verdict='AC')::int AS accepted,
        count(*) FILTER (WHERE verdict IN ('AC','WA','CE','RE','TLE','MLE'))::int AS graded
        FROM submissions s JOIN problems p ON p.id=s.problem_id WHERE s.user_id=$1 AND s.custom_input IS NULL`,[user]);
      const { rows:activity } = await db.query(`SELECT (created_at AT TIME ZONE 'UTC')::date::text AS date, count(*)::int AS count
        FROM submissions WHERE user_id=$1 AND custom_input IS NULL AND created_at >= now()-interval '83 days'
        GROUP BY 1 ORDER BY 1`,[user]);
      const { rows:recent_decoded } = await db.query(`SELECT p.slug,p.title,p.difficulty,min(s.created_at) AS accepted_at
        FROM submissions s JOIN problems p ON p.id=s.problem_id
        WHERE s.user_id=$1 AND p.kind='decode' AND s.verdict='AC' AND s.custom_input IS NULL
        GROUP BY p.id ORDER BY accepted_at DESC LIMIT 30`,[user]);
      const {rows:accepted_activity} = await db.query(`SELECT * FROM (SELECT DISTINCT ON (p.id,s.contest_id)
        p.slug,p.title,CASE WHEN s.contest_id IS NOT NULL THEN 'contest' ELSE p.kind END AS category,
        s.language,s.verdict,s.created_at AS accepted_at
        FROM submissions s JOIN problems p ON p.id=s.problem_id
        WHERE s.user_id=$1 AND s.verdict='AC' AND s.custom_input IS NULL
        ORDER BY p.id,s.contest_id,s.created_at,s.id) first_acceptances ORDER BY accepted_at DESC,slug LIMIT 100`,[user]);
      const {rows:accepted_days} = await db.query(`SELECT (created_at AT TIME ZONE 'UTC')::date::text AS date,count(*)::int AS count
        FROM submissions WHERE user_id=$1 AND verdict='AC' AND custom_input IS NULL
        AND created_at >= date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' - interval '83 days'
        GROUP BY 1 ORDER BY 1`,[user]);
      return json(res,200,{...metrics,activity,recent_decoded,accepted_days,accepted_activity});
    }
    if (path === '/api/session') {
      session(req,res);
      return json(res,200,{active:true});
    }
    if (path === '/api/problems') {
      const user = session(req,res);
      const { rows } = await db.query(`SELECT p.slug,p.title,p.difficulty,p.kind,p.topics,p.time_limit_ms,p.memory_limit_mb,
        EXISTS (SELECT 1 FROM submissions s WHERE s.user_id=$1 AND s.problem_id=p.id AND s.verdict='AC' AND s.custom_input IS NULL) AS solved
        FROM problems p ORDER BY p.id`,[user]);
      return json(res,200,rows);
    }
    if (slug) {
      const detail = await problemDetail(slug);
      if (detail.kind === 'decode') {
        const user = session(req,res);
        const { rows:[{solved}] } = await db.query(`SELECT EXISTS (SELECT 1 FROM submissions
          WHERE user_id=$1 AND problem_id=$2 AND verdict='AC' AND custom_input IS NULL) AS solved`,[user,detail.id]);
        const challenge = catalogBySlug.get(slug);
        detail.starters = publicStarters(challenge);
        detail.starter = detail.starters?.python;
        detail.editorial_locked = !solved;
        if (!solved) delete detail.editorial_md;
      } else if (new URL(req.url,'http://localhost').searchParams.has('contest')) {
        delete detail.editorial_md;
      } else {
        detail.decoding = getProblemDecoding(slug,detail.difficulty);
      }
      return json(res,200,detail);
    }
    if (path === '/api/contests') {
      const { rows } = await db.query('SELECT slug,title,start_time,end_time FROM contests ORDER BY start_time DESC');
      return json(res,200,rows);
    }
    if (contest) return json(res,200,await contestDetail(contest));
    if (path === '/api/submissions') {
      const user = session(req,res);
      const problem = new URL(req.url,'http://localhost').searchParams.get('problem');
      const { rows } = await db.query(`SELECT ${submissionFields.split(',').map(field => 's.'+field).join(',')}
        FROM submissions s JOIN problems p ON p.id=s.problem_id WHERE s.user_id=$1 AND p.slug=$2 ORDER BY s.created_at DESC LIMIT 30`,[user,problem]);
      return json(res,200,rows);
    }
    return json(res,404,{error:'API route not found.'});
  } catch (error) {
    if (!error.status) console.error('Arena request failed:',error.message);
    const fallback = !error.status && !res.headersSent && req.method === 'GET'
      ? fallbackCatalog(path,new URL(req.url,'http://localhost').searchParams) : undefined;
    if (fallback) return json(res,200,fallback);
    if (!res.headersSent) json(res,error.status ?? 503,{error:error.status ? error.message : 'The arena is temporarily unavailable.'});
    else res.end();
  }
}
