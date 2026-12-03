# Assets

## Mascot Asset Library — AI-generated

**Every image in `Mascot Asset Library/` was made with ChatGPT image generation (OpenAI).** They are reference art for Doel, the MediBridge mascot: a character sheet, poses, turnarounds and usage examples.

## Interactive 3D companion

The character sheet and turnarounds guide the proportions, plumage, teal collar and stethoscope of the [Doel model](../web/src/assets/doel/doel.glb). The GLB contains six animation clips for welcoming, resting, listening, speaking, celebrating and expressing concern. The record clipboard and donor pin are separate parts of the model.

The [model authoring script](../web/scripts/doel/build-model.mjs) builds the geometry and packs the GLB. The [gesture definitions](../web/scripts/doel/gestures.mjs) animate the wings, head, beak, eyelids and tail. Run `node scripts/doel/build-model.mjs` from `web/` after installing its dependencies to regenerate the asset. The adjacent WebP files are stills rendered from the model for small illustrations and loading placeholders.

The design page at `/design#doel` lets you rotate Doel and replay each pose.

## Logo and app icons

The MediBridge logo is the full figure of the 3D Doel, with the stethoscope and the prescription clipboard, in front of a teal medical cross on a white tile. It is rendered from the [Doel model](../web/src/assets/doel/doel.glb) in its resting pose. The app uses `web/src/assets/brand/logo.webp`; the browser and installed app icons are in `web/public/`.
