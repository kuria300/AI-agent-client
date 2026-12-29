/*
so in old way we use node_modules to store our pacakages in this proj 
has its own another has its own so we install axios it present twice but with yarn berry no node_modules
 we use the global cache to store axios that can be used with more than one project and pnp.cjs acts as a link to that cache when we import it in a module it fetches from there and they are stored as zip files while yarnrc.yml is the master configuration for the project   
where we set nodeLinker: pnp    

So .yarn/cache in your project is not fetched FROM global cache — it's a copy used for committing to git or offline use. Many projects skip it entirely!

npmMinimalAgeGate: 0 - do not wait.Let me install any package immediately, even if it was published one minute ago.
enableScripts: true - allow running background tasks like installing c++ native files
approvedGitRepositories: - Trust and allow dependencies cloned from any Git repository on the internet."
  - "**"

ai-agent-client/
  .yarn/
    cache/        ← zip files live here (local mirror)
    sdks/         ← after running sdks command
    releases/     ← yarn berry itself lives here
  .pnp.cjs        ← the magic map (auto-generated)
  .pnp.loader.mjs ← helps Node.js read the map
  .yarnrc.yml     ← master config (nodeLinker: pnp)
  next.config.mjs ← with turbo root fix
  package.json



  The local .yarn/cache is called "Zero Installs" — it's optional but powerful:

Without Zero Installs:
  teammate clones repo → runs yarn install → downloads from internet ❌ slow

With Zero Installs (commit .yarn/cache):
  teammate clones repo → packages already there in zips → works instantly ✅


~/.yarn/berry/cache/          ← GLOBAL cache (your whole laptop)
  axios-npm-1.x.x-abc123.zip
  react-npm-18.x.x-xyz789.zip

your-project/
  .yarn/cache/                ← LOCAL mirror (optional, for offline/teams)
  .pnp.cjs                    ← the magic map
  .yarnrc.yml                 ← master config





  When you ran:

bash
yarn dlx @yarnpkg/sdks vscode

Yarn created a special cheat sheet for VSCode inside .yarn/sdks/:

.yarn/
  sdks/
    typescript/   ← "hey VSCode, TypeScript lives HERE in the zips"
    eslint/       ← "hey VSCode, ESLint lives HERE in the zips"

It's like VSCode was a new kid at school who didn't know where anything was. The SDK is like a friendly teacher saying:

"Don't look in node_modules! Look in the zip files over THERE!"

Then you picked "Use Workspa_ce Version"

VSCode has its OWN built-in TypeScript it uses to check your code. But YOUR project has a different TypeScript inside the PnP zips.

When you clicked "Use Workspace Version" you told VSCode:
use workspace version  means use ts from the zips in .yarn/sdks/typescript/lib instead of VSCode's built-in TypeScript.

Don't use YOUR built-in TypeScript
Use the TypeScript from OUR project's zip files

Now VSCode can see everything and the red errors go away.





service worker sit between the browser and network and can intercept network requests, cache or retrieve resources from the cache, 
and deliver push messages. 
It is a script that runs in the background, separate from the web page, opening the door to features that don't need a web page or user interaction. 
its just a javascript file that runs in background and can intercept newtork reqs, cache or retrive from cache and deliver push messages.

browser -> network -> server ->response -> browser
no sw

browser -> service worker -> network -> server -> response -> service worker -> browser
with sw

network request is when a browser requests a resource from the server, such as an HTML page, CSS file, JavaScript file, or image.


const pwaConfig = withPWA({
  dest: "public",
  // where Next.js puts the generated SW file
  // generates public/sw.js  and  public/workbox-xxxx.js
  // sw.js      = your service worker
  // workbox    = Google's library that does the heavy caching logic
  // you never write these files manually — next-pwa generates them

  register: true,
  // automatically registers the SW when your app loads
  // without this you'd have to manually write:
  // navigator.serviceWorker.register('/sw.js')
  // register: true does that for you automatically
  // happens once — browser remembers it forever after

  skipWaiting: true,
  // this is exactly what you described
  // normally SW lifecycle is:
  //
  // you push new code
  //       ↓
  // new SW downloaded by browser
  //       ↓
  // new SW WAITS — old SW still running
  //       ↓
  // user closes ALL tabs
  //       ↓
  // new SW activates — now serving new code
  //
  // skipWaiting = true skips that waiting phase
  // new SW activates IMMEDIATELY when downloaded
  // no need to close tabs
  // perfect for local development where you push changes often

  disable: process.env.NODE_ENV === "development",
  // SW in dev mode = nightmare
  // it caches aggressively so your changes dont show up
  // you change code → browser serves cached old version → confusion
  // disable in dev = SW only works in yarn build + yarn start
  scope: "/",
  // scope = which pages the SW controls
  // "/" = all pages
  // you can also do "/blog" = only blog pages
})


manifest.json
startUrl: '/'  tells the browser to open the app at the root URL when launched from home screen.
Without proper icons, Chrome won't show the install prompt — I learned this the hard way.

"start_url": "/": This tells the app which page to open first. The slash / means "the very front door" or the home page of your website.
"display": "standalone": This is a magic command that tells the phone to hide the web browser’s address bar and buttons. It makes your website look and feel like a real, separate app.
"orientation": "portrait": This locks the screen so it only works when you hold your phone upright (tall), like when you are reading a book, instead of sideways.
*/ 

/*
tYPESCRIPT TYPES
1.unkown is a type-safe counterpart of any. It means we don’t know the type of a variable, so we can’t do anything with it until we check its type. We can assign any value to unknown, but we can’t assign unknown to any other type without first asserting or narrowing its type.
2. never is a type that represents values that never occur. It is used for functions that never return (e.g., they throw an error or have an infinite loop) or for variables that can never have a value. A function with a return type of never indicates that it will not complete normally.

3. void is a type that represents the absence of a value. It is commonly used as the return type of functions that do not return anything. A function with a return type of void can still perform actions, but it does not produce a value to be used elsewhere.


Generics

function identity<T>(arg: T): T {
  return arg;
}

const output = identity<string>("Hello, Generics!"); // T is inferred as string
console.log(output); // Output: Hello, Generics!

interface backpack<T> {
  items: T[];   string[] or number[] or any type of array
  addItem: (item: T) => void;
  getItems: () => T[];  returns an array of items of type T
  removeItem: (item: T) => void;
  clearItems: () => void;
  isOpen: T

}

declare const backpack: backpack<string>;
declare const backpack: backpack<number>;

backpack.addItem("Notebook");
backpack.addItem("Pen");


The as assertion in TypeScript tells the compiler: "Trust me, I know this value is actually of this specific type, even if you think otherwise."

It does not change the data at runtime; it only changes how TypeScript checks the code during development.
*/ 