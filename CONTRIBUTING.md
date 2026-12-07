# Contributing

Corrections and suggestions are welcome.

- **An action level is wrong or out of date?** Open an issue with the FDA page that shows the current value. This is the most useful report you can make.
- **Want to add a level?** Edit `data/action_levels.json`, give the official source address, run `python tools/build_data.py`, and open a pull request with all three files in `data/`.
- **Want to change the page or the rules?** Decision rules live in `logic.js`. Add a check to `tests/tests.html` and open it in a browser; every line should say PASS.

The page must keep working when opened straight from disk with no internet connection, so please do not add outside libraries or web requests.
