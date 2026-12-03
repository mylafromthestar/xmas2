# Merry Christmas Wheel 🌲

Tap the wheel! The amount will be your aguinaldo :)

Files (all go in the **top level** of your GitHub repo / website folder):

- `index.html`, `style.css`, `script.js` – the wheel page
- `spin.php` – decides the prize on the server (needs a PHP host, like your Hostinger plan)

## Change the odds
Edit the `$odds` list in `spin.php`. Set `$fixedPrize` to a number (e.g. `50`) to always give that amount, or `null` to use the odds.
