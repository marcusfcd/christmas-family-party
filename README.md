# Christmas Family Party: The Holiday Championship

A 3D party game for up to eight people, live on every device. One person hosts, everyone else joins with a link or a five-letter code. Nobody needs an account to play.

## Put it online (free, about 10 minutes)

1. Unzip this folder on a computer.
2. Create a free account at https://github.com, then choose **New repository**. Name it `christmas-family-party`, pick **Private** or **Public**, and create it.
3. On the new repository page choose **uploading an existing file**. Drag in everything that is *inside* this folder (`public`, `server.js`, `package.json`, `render.yaml`, `README.md`), then **Commit changes**.
4. Create a free account at https://render.com and sign in with GitHub.
5. Choose **New**, then **Web Service**, and pick the repository. Use these settings if they are not filled in already:
   - Build command: `npm install`
   - Start command: `npm start`
   - Instance type: **Free**
6. Deploy. When it finishes, Render shows your address, such as `https://christmas-family-party-xxxx.onrender.com`. Open it.

On the free plan the site goes to sleep after 15 quiet minutes and takes about a minute to wake. Open it shortly before the party. It stays awake while people are playing online.

## Play

1. The host opens the site on a computer or a laptop connected to the TV: **Play Online**, then **Host a party**.
2. Send the party link, or read out the code.
3. Everyone types a name and picks a character. The host starts the game.

Keep the host's window in front: the game runs there and pauses if the host switches away.

## Try it on one computer or your home Wi-Fi

Install Node 20 or newer, open a terminal in this folder, then run `npm install` and `npm start`. Open http://localhost:3000. Other devices on the same Wi-Fi can use `http://<your computer's IP address>:3000`.

## What is where

- `server.js` serves the files and passes live messages between players. It stores nothing.
- `public/js/net.js` is the online mode, `public/js/relay.js` its connection.
- `public/js/board.js` is the board, `arena.js`, `race.js` and `station.js` hold the mini-games.
- Statistics, saved games and photos stay in each player's own browser. During a party, the host's character looks and photos are sent to the players in it.
