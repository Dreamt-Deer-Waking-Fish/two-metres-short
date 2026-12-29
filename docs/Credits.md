# Design sources and credits

## Where the lesson comes from

- [Widjaja and Vale, 2021, *Counterexamples: Challenges Faced by Elementary Students When Testing a Conjecture About the Relationship Between Perimeter and Area*](https://files.eric.ed.gov/fulltext/EJ1339966.pdf#page=9). Tables 3 and 4 report 82 pieces of work, including paired work, from Years 4–6. Some pupils who found an exception did not use it to resolve the conjecture. This motivated the separation between constructing a rectangle and judging the wall. The sample is from the published study. It says nothing about performance in this prototype.
- [Stylianides and Stylianides, 2009](https://eric.ed.gov/?id=EJ838948). This work with prospective teachers informed the transition from empirical evidence to proof. The age group differs. The story places a complete finite enumeration next to a proof about arbitrary positive lengths so pupils can ask what changes at the edge of the map.
- [Standards for Mathematical Practice, MP3](https://www.thecorestandards.org/wp-content/uploads/Math_Standards.pdf#page=6). The learning target asks pupils to construct an argument, check its assumptions and explain a counterexample. The assessment gives a separate point for explaining why one exception suffices.

The narrative, plots, character, prompts, challenge format and example sequences were developed for this project. The [mathematics note](Mathematics.md) gives the derivations and counts. The [proposed evaluation](classroom/Assessment.md#proposed-comparison-study) is a plan. There are no classroom outcome claims.

## Production and assistance

The entrant commissioned and reviewed the design direction. OpenAI Codex and parallel coding agents contributed design work, mathematics, implementation, tests, teaching materials, presentation and editorial assistance. OpenAI image generation supplied Pip and the landscape. The fields, stitches, rulers, plots, marker shapes and interactive diagrams are drawn using code. The prototype uses no runtime generative service.

The game creates short interaction effects using Web Audio. The separate demonstration uses screen captures of the playable application, a presentation band, captions, synthetic English narration and an original score made with OpenAI Sound. It contains no recordings of pupils. All example records and puzzle attempts are simulated.

## Fonts and tools

- [Fraunces](https://github.com/undercasetype/Fraunces) by The Fraunces Project Authors, copyright 2018. [SIL Open Font License 1.1](../assets/fonts/fraunces-OFL.txt).
- [Nunito Sans](https://github.com/Fonthausen/NunitoSans) by The Nunito Sans Project Authors, copyright 2016. [SIL Open Font License 1.1](../assets/fonts/nunito-sans-OFL.txt).
- Local system fonts supply Chinese glyphs. No system font files are distributed.
- The source lists optional development dependencies and exact versions in [package-lock.json](../package-lock.json). esbuild creates the portable edition. Playwright and axe-core exercise browser workflows and selected accessibility rules. The runtime uses standard browser APIs.

The SIL licences above apply to the named font software. They do not license the rest of the project.
