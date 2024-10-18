# kotahi-importer

This is a WordPress plugin that adds a Gutenberg block to the editor that will allow adding a list of articles on a Flax site or in Kotahi to a WordPress post or page.

## Installation for development

Clone the repository; use `npm install` to install the Node dependencies. 

There are a number of ways you can run a WordPress site for development; since we're already using Docker at Coko and presumably you have that running, I'd suggest using `wp-env`. Follow the instructions here: https://developer.wordpress.org/block-editor/getting-started/devenv/get-started-with-wp-env/ to install `wp-env`. Basically that boils down to installing that globally:

```
npm -g install @wordpress/env
```

From there in the root of this directory, run `wp-env start`. After a while (for the first run) his will start a WordPress site in a Docker container. You can access the site at `http://localhost:8888`; the username is "admin" and the password is "password". What you're getting is an empty WordPress site with the plugin installed.

To develop the plugin, you'll need to run `npm start` in the plugin directory. This will start a development server that will watch for changes to the plugin files and rebuild the plugin as needed. You can then activate the plugin in the WordPress admin and add the block to a post or page.

To stop the development server, use `Ctrl-C`. To stop the WordPress site, use `wp-env stop`.

## Installing on other installs of WordPress

To build the plugin, run `npm run build`. (Note that I modified this from the default – there's something slightly odd about the default build script, and it wasn't copying all the files that it needed to). Zip the `build` directory and upload it to your WordPress site as you would any other plugin. That could also be uploaded to the WordPress plugins directory.

## How this works, basics

There are two major parts of this, the editing interface and the rendering interface. The editing interface is a block that can be added to a post or page – in the list of possible blocks, you'll see "Kotahi Importer". When that's chosen, there are a bunch of options at the right; choose them and save them. This is a React component.

By default, we're showing the most recent posts. If you choose "collection" or "topic", you can choose to show the posts from a collection or topic, if they exist.

The rendering interface is what's used to render the block when the client requests the page or post. Rendering is done in PHP; it takes the props that it's getting and loads the data from Flax or Kotahi, and then renders the list of articles as HTML. This is dynamic, so it's done every time the user opens the page.

## Current issues

 - There are two different ways this could be done: pulling from Flax, or pulling from Kotahi's GraphQL interface. Getting data from Flax is relatively easy, but it's not as flexible as getting data from Kotahi. The current implementation is pulling from Flax, but that only lets us select what's available in the Flax template. (You could get information from a collection if you pointed the Flax implementation at a Flax URL that pulled data from a collection.) I had trouble getting data out Kotahi's GraphQL API, though that should be fairly straightforward to implement. 
 - This is still running into a CORS issue when run in the wild. I think to resolve this we're going to need to add headers to the Flax server (or Kotahi server) to allow requests from the WordPress site. This is a bit of a pain, but it's the only way to get around the CORS issue. I think optimally that would be set dynamically in Kotahi itself.

## Future work

 - This could theoretically be connected to a Ketty server, though the interface might be a bit different – I'm not sure if that's the same plugin or a different one.
 - Right now, the Flax/Kotahi URL is locally scoped, which means you can have different blocks pulling in content from different Kotahi instances. It might make sense to rework this to be a global setting, so that you can set the URL once and then use that URL for all blocks. 