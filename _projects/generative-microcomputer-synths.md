---
title: "generative microcomputer synths"
subtitle: "audio programming"
date: 2024-08-01
date_label: "Aug - Dec '24"
categories: [tools, sound design]
image: "generative-microcomputer-synths.jpg"
featured: true
---

I made a set of generative microcomputer digital synthesizers using RNBO (from Max/MSP) for software, and Raspberry Pis for hardware. The synths can be controlled by a MIDI controller or OSC messages over the network, and the stereo audio can be outputted via analog or bluetooth connection.

I created different programs that can be installed on the Raspberry Pis to generate different sounds, most of which are generative. This means that the user sets parameters to control the synth's use of randomness to generate notes over time on its own. The user also has manual control over the timbre of the sound being generated.

I created one program which is meant to synchronize looped playbacks of audio files over multiple Raspberry Pis at once. This was mostly designed for multichannel sound work (i.e. work with more than two speakers) or installations where the multichannelsound needs to be played back in sync.
