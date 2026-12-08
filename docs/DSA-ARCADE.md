# Place AI homepage template

The root URL (/) plays the existing glass logo intro and opens Home without another navigation. Skip intro and reduced motion go straight to Home. The glass Home button opens /home directly. The original overview is still available at /landing, and the insertion-sort visualizer remains at /visualize. The homepage uses the original Glyph Fan Motion Template by Kedhareswer Naidu, under homepage-template (see its MIT license). The header uses Place AI navigation, appearance and profile controls. The header uses the existing Place AI logo, and the scroll scenes are unchanged. The original art is loaded from its published asset host.

Docker builds it automatically. For a non-Docker run, use npm --prefix homepage-template ci --ignore-scripts and npm --prefix homepage-template run build -- --base=/home/ before starting the app. A dependency lock was added for repeatable builds.

The previous DSA Arcade is no longer routed or loaded by Place AI.

Home includes an optional binary-search console in the blue device scene. The game runs locally, with a step-by-step replay in Visualize. Use /home?console=classic to compare against the original console and captions without the game.
