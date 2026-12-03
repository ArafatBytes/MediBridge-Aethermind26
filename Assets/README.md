# Assets

## Mascot Asset Library — AI-generated

**Every image in `Mascot Asset Library/` was made with ChatGPT image generation (OpenAI).** They are reference art for Doel, the MediBridge mascot: a character sheet, poses, turnarounds and usage examples.

## Interactive 3D companion

The character sheet and turnarounds guide the proportions, plumage, teal collar and stethoscope of the [Doel model](../web/src/assets/doel/doel.glb). The GLB contains six animation clips for welcoming, resting, listening, speaking, celebrating and expressing concern. The record clipboard and donor pin are separate parts of the model.

The [model authoring script](../web/scripts/doel/build-model.mjs) builds the geometry and packs the GLB. The [gesture definitions](../web/scripts/doel/gestures.mjs) animate the wings, head, beak, eyelids and tail. Run `node scripts/doel/build-model.mjs` from `web/` after installing its dependencies to regenerate the asset. The adjacent WebP files are stills rendered from the model for small illustrations and loading placeholders.

The design page at `/design#doel` lets you rotate Doel and replay each pose.

## Logo and app icons

The MediBridge logo is a doel (magpie-robin) in its own dark-and-light markings, with a medical cross on its teal breast, on a white tile. The master is [`web/src/assets/brand/logo.svg`](../web/src/assets/brand/logo.svg); the browser and installed app icons in `web/public/` are rendered from the same shapes. The illustrated and 3D Doel are the guide inside the app and are not used as the logo.
