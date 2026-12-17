<div align="center">

# The Last Version

**A narrative ASCII game about a lonely student, his AI companion, and an invitation three years overdue.**

<img src="assets/monsoon.png" alt="A student at his laptop as monsoon rain falls over the campus" width="860">

</div>

At 2:14 a.m., the lights go out. An invitation arrives from the old computer lab. It says you've already agreed to play.

You said yes three years ago.

Walk through a rain soaked university hostel, restore power to the lab, and follow a game save that someone opened tonight. Keep an eye on JARVIS. He remembers the parts you forgot.

## Play

Open `index.html` in a modern browser, or serve the folder locally for the full ASCII effect:

```sh
python -m http.server 8137
```

Open [localhost:8137](http://localhost:8137). The game runs locally without an API key or account. Progress is saved in your browser.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Walk or move the editor cursor |
| E or Space | Interact or advance dialogue |
| Click or tap | Walk, inspect, or place an object |
| 1–5 | Pick an object in the room editor |
| Tab | Hand the room over to JARVIS |
| Esc | Pause |

The game has three endings. Your last room determines which one you see. After the credits, **Rebuild the room** lets you try another layout.

## Made of text

The renderer samples each scene and draws it back as colored letters and punctuation. Tiny slashes and bars carry the edges of the furniture, while amber lamps and blue window light bring out what you can explore. Dialogue has subtitles and short character sounds. Music, chatter, and motion can be turned off in Settings.

**Created by Prashlesh Pratap Singh.** Built with HTML, CSS, JavaScript, Canvas, and Web Audio. Environment artwork was created with ImageGen. The typefaces are Jersey 10 and IBM Plex Mono, with their licenses in `assets/`.
