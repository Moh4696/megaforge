# PROMPT

## How this was built

- Model: Claude Opus 5.5 in Claude Code (desktop app), 2026-12-03. About 41 minutes from go-ahead to a
  tested site, plus a recorded scroll-through clip.
- Inputs: four images supplied by the user.
  1. Optimus Prime on orange
  2. Bumblebee on yellow
  3. a blue Optimus Prime on maroon
  4. a red-grid poster with the Autobot logo, signed サブジェクトゼロ (Subject Zero)
- Image and video work on Higgsfield (162 credits in total):
  - bytedance 2K upscale of the three robot images
  - nano_banana_pro edits for the halfway keyframes and the truck end frames; one truck frame was
    cleaned in code (backdrop repaint and a new ground shadow)
  - gpt_image_2_5 for the clean Bumblebee car end frame
  - Kling 4.0 image-to-video, 1080p, 9:16, 10 s, ordered start / middle / end keyframes, one clip per
    robot. MiniMax H3 was tried first and refused all three characters.
  - the Midnight clip is two renders spliced at its parts-diagram frame, because the first render
    smeared from robot to truck in two frames. A 5 s Kling segment from the spread parts to the truck
    replaced the smear.
- Everything else is hand-written HTML, CSS and JS: CSS 3D boxes, GSAP ScrollTrigger, Lenis.

## The original prompts (the user's words)

> let's create a 3d interactive animated website for tranformers Toy store, I was us to use these images as the hero and I want to see their tranformation on the website land. we have credit on higgsfield to use. Like you explain this, but the first three images, I don't know how we can put the three images together and they'll be on the bottom right corner of the screen the minute the page loads. And as we scroll down, we see transformation of the transformers. And tell me your ideas and picture ideas to me. I want it to be nice and amazing and beautiful.

After a few hero layouts were proposed (option B was the three robots as 3D window toy boxes):

> let's build it as it's for a client, the store name Megatron or find something more attactive. i like B but I want the background to be Red with grid like the last reference image i gave you.

## A prompt that recreates this project

Build a static, no-build-step landing page for a fictional toy store called MEGAFORGE that sells
converting robot figures. Use four supplied images: three portrait robot illustrations (orange, yellow
and maroon backgrounds) and a red-grid poster.

**Look.** The page "paper" is the poster's red grid: #EE1C47 with 64 px white grid lines at 20%
opacity. Ink #14152a, navy #151936, cream #F4EFE4, yellow #FFC803, cyan #2FE6D8. Headlines in Anton,
UI labels in Chakra Petch 700 with wide letter-spacing, body in Space Grotesk. Make an original crest:
a cut-corner shield with an M and a diamond spark punched out (do not use the Autobot logo as the mark).
Nav: crest + MEGAFORGE wordmark, centred katakana メガフォージ over "TOY CO. / EST. 2026", links and a
cart button.

**Hero.** Left: eyebrow "Series 01 · Collector-grade converting figures", a three-line headline
"Robots, / built to / change." (last line in ink with a yellow underline), one line of copy, two buttons.
A giant white crest sits behind. Bottom-right: the three robots as CSS 3D window toy boxes, fanned and
overlapping. Each box is a real cube: a front face with a red top band (crest, wordmark, No.), a 9:16
window holding the art, a navy bottom band (name, class, steps, AGES 8+) and a hang tab; side faces with
diagonal stripes and vertical text; a back face with the robot and vehicle side by side and a barcode; a
top face. Size everything from one --bw variable. On load the boxes deal in from the lower right with a
spin, and they tilt toward the mouse.

**Theatre.** One sticky full-screen stage inside a tall track, driven by one paused GSAP timeline whose
progress follows ScrollTrigger (Lenis for smooth scroll). Scrolling moves box 1 to the centre stage
while the hero copy leaves. Per robot, a chevron wipe floods the background with its colour (#E0883B,
#FFC803, #652831) under the grid. Copy appears on the left: number and class, name, one line, five
named steps that light up in order, a robot-to-vehicle meter, a step counter and a price with Add to
cart. A huge outlined name drifts behind. The box's window plays a 10 s robot-to-vehicle clip, scrubbed
by scroll: load the clip as a Blob so it is always seekable, and coalesce seeks (never seek while
seeking; re-seek on 'seeked'). Comic sparks with ink outlines fly from the window while the clip moves.
Between robots, the old box spins out to the left and the next spins in from the right. The third robot
gets a parts-diagram moment with numbered part tags over the window. After the third, a red wipe returns
to the grid and the page flows on.

**Below.** "The shelf": four cards (three figures and the print) with hover tilt and a Convert button
that swaps robot art for the vehicle; a Robot mode / Vehicle mode toggle flips them all in a stagger.
"The collector drop": the poster with mouse-follow tilt and glare, a "312 of 500 claimed" meter and Add
print. Footer with a newsletter form and the trademark line. Cart: a right-hand drawer, quantity
buttons, subtotal, toast messages, stored in localStorage; Checkout says it opens at launch.

**Phones.** The boxes sit along the bottom of the hero, the crest becomes a faint watermark, and chapter
copy moves into a compact card under the box. Use 576x1024 clips there. Respect reduced motion.
