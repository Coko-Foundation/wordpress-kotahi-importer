/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/edit.js":
/*!*********************!*\
  !*** ./src/edit.js ***!
  \*********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ Edit)
/* harmony export */ });
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__);
/**
 * Retrieves the translation of text.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-i18n/
 */


/**
 * Imports the InspectorControls component, which is used to wrap
 * the block's custom controls that will appear in in the Settings
 * Sidebar when the block is selected.
 *
 * Also imports the React hook that is used to mark the block wrapper
 * element. It provides all the necessary props like the class name.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/#inspectorcontrols
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/#useblockprops
 */


/**
 * Imports the necessary components that will be used to create
 * the user interface for the block's settings.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/components/panel/#panelbody
 * @see https://developer.wordpress.org/block-editor/reference-guides/components/text-control/
 * @see https://developer.wordpress.org/block-editor/reference-guides/components/toggle-control/
 */


/**
 * Imports the useEffect React Hook. This is used to set an attribute when the
 * block is loaded in the Editor.
 *
 * @see https://react.dev/reference/react/useEffect
 */


/**
 * The edit function describes the structure of your block in the context of the
 * editor. This represents what the editor will render when the block is used.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#edit
 *
 * @param {Object}   props               Properties passed to the function.
 * @param {Object}   props.attributes    Available block attributes.
 * @param {Function} props.setAttributes Function that updates individual attributes.
 *
 * @return {Element} Element to render.
 */

const defaultKotahiUrl = "https://kotahi.cokodemo.net/Journalworkflow/"; // "https://kotahidev.cloud68.co/kotahi/";

const defaultHeader = "Latest articles from Kotahi:";
const getDataFromUrl = async url => {
  try {
    const response = await fetch(url);
    const htmlString = await response.text();
    var doc = new DOMParser().parseFromString(htmlString, "text/html");
    const articles = doc.querySelectorAll("article");
    const data = Array.from(articles).map(article => {
      // console.log(article);
      const articleUrl = article.querySelector(".article-title a").getAttribute("href");
      const title = article.querySelector(".article-title a").textContent;
      const author = article.querySelector(".author-name").textContent;
      const topics = article.querySelector(".topics").textContent;
      const date = article.querySelector("time").textContent;
      return {
        url: articleUrl,
        title,
        author,
        date,
        topics
      };
    });
    return {
      success: true,
      data
    };
  } catch (error) {
    console.error("Error fetching!", error);
    return {
      success: false,
      data: []
    };
  }
};
const getCollections = async () => {
  const collectionNames = [];
  // TODO: fetch collectionNames from Kotahi GraphQL API
  return collectionNames;
};
const getTopics = async () => {
  const topicNames = [];
  // TODO: fetch topics from from Kotahi GraphQL API
  return topicNames;
};
function Edit({
  attributes,
  setAttributes
}) {
  const {
    kotahiUrl,
    numberOfPosts,
    data,
    showAuthor,
    showDate,
    showTopic,
    showHeader,
    blockHeader,
    workingUrl,
    styleType,
    useCollection,
    useTopic,
    collectionName,
    topicName
  } = attributes;
  const [kotahiWorks, setKotahiWorks] = (0,react__WEBPACK_IMPORTED_MODULE_3__.useState)(Boolean(workingUrl));
  const [status, setStatus] = (0,react__WEBPACK_IMPORTED_MODULE_3__.useState)("Check");
  const [collectionNames, setCollectionNames] = (0,react__WEBPACK_IMPORTED_MODULE_3__.useState)([]);
  const [topicNames, setTopicNames] = (0,react__WEBPACK_IMPORTED_MODULE_3__.useState)([]);
  const [message, setMessage] = (0,react__WEBPACK_IMPORTED_MODULE_3__.useState)("");
  (0,react__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
    // Is there a better way to do this?
    if (!numberOfPosts) {
      setAttributes({
        numberOfPosts: 5
      });
    }
    if (!kotahiUrl && !workingUrl) {
      setAttributes({
        kotahiUrl: defaultKotahiUrl
      });
    }
    if (workingUrl) {
      setAttributes({
        kotahiUrl: workingUrl
      });
      setStatus("Recheck");
    }
    if (!blockHeader) {
      setAttributes({
        blockHeader: defaultHeader
      });
    }
  }, [numberOfPosts, data, workingUrl, setStatus, setAttributes, blockHeader]);
  (0,react__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
    const handleGetCollections = async () => {
      const newCollectionNames = await getCollections();
      return newCollectionNames;
    };
    if (useCollection) {
      console.log("Looking for collections!");
      const newCollectionNames = handleGetCollections();
      if (newCollectionNames.length) {
        console.log("Collections found: ", newCollectionNames);
        setCollectionNames(newCollectionNames);
      } else {
        console.log("No collections found.");
        setCollectionNames([]);
        // Turn this on if you wnat to disable the selector when no collections are found
        // setAttributes({ useCollection: false });
      }
    }
  }, [useCollection]);
  (0,react__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
    const handleGetTopics = async () => {
      const newTopicNames = await getTopics();
      return newTopicNames;
    };
    if (useTopic) {
      console.log("Looking for topics!");
      const newTopicNames = handleGetTopics();
      if (newTopicNames.length) {
        console.log("Topics found: ", newTopicNames);
        setTopicNames(newTopicNames);
      } else {
        console.log("No topics found.");
        setTopicNames([]);
        // Turn this on if you wnat to disable the selector when no topics are found
        // setAttributes({ useTopic: false });
      }
    }
  }, [useTopic]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.InspectorControls, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.PanelBody, {
        title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Settings", "kotahi-importer"),
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          style: {
            display: "flex",
            alignItems: "center"
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.TextControl, {
            label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Flax URL", "kotahi-importer"),
            value: kotahiUrl,
            onChange: value => {
              setMessage("");
              setAttributes({
                kotahiUrl: value
              });
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.Button, {
            variant: "secondary",
            style: {
              marginLeft: "1em",
              height: "30px"
            },
            onClick: async () => {
              setMessage("");
              setStatus("Loading...");
              getDataFromUrl(kotahiUrl).then(result => {
                if (result.success) {
                  setAttributes({
                    data: result.data
                  });
                  setAttributes({
                    workingUrl: kotahiUrl
                  });
                  setStatus("Recheck");
                  setKotahiWorks(true);
                  // TODO: this should also get topics and collections!
                } else {
                  setStatus("Check");
                  setMessage("URL failed.");
                }
              });
              // setTimeout(() => {
              //   setAttributes({ workingUrl: kotahiUrl });
              //   setStatus("Recheck");
              // }, 1000);
            },
            children: status
          })]
        }), message && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
          className: "message",
          style: {
            color: "red",
            marginTop: "-20px"
          },
          children: message
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToggleControl, {
          checked: useTopic,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Use topic", "kotahi-importer"),
          onChange: () => setAttributes({
            useTopic: !useTopic
          })
        }), useTopic && (topicNames.length ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.SelectControl, {
          value: topicName,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Choose topic", "kotahi-importer"),
          options: topicNames.map(thsiTopicName => {
            return {
              label: thsiTopicName,
              value: thsiTopicName
            };
          }),
          onChange: newTopicName => setAttributes({
            topicName: newTopicName
          })
        }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
          children: "No topics found!"
        })), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToggleControl, {
          checked: useCollection,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Use collection", "kotahi-importer"),
          onChange: () => setAttributes({
            useCollection: !useCollection
          })
        }), useCollection && (collectionNames.length ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.SelectControl, {
          value: collectionName,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Choose collection", "kotahi-importer"),
          options: collectionNames.map(thisCollectionName => {
            return {
              label: thisCollectionName,
              value: thisCollectionName
            };
          }),
          onChange: newCollectionName => setAttributes({
            collectionName: newCollectionName
          })
        }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
          children: "No collections found!"
        })), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("hr", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToggleControl, {
          checked: showHeader,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Show header", "kotahi-importer"),
          onChange: () => setAttributes({
            showHeader: !showHeader
          })
        }), showHeader && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.TextControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("header", "kotahi-importer"),
          value: blockHeader,
          onChange: value => setAttributes({
            blockHeader: value
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.TextControl, {
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Max number of posts to show", "kotahi-importer"),
          value: numberOfPosts,
          type: "number",
          onChange: value => setAttributes({
            numberOfPosts: value
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToggleControl, {
          checked: showAuthor,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Show author", "kotahi-importer"),
          onChange: () => setAttributes({
            showAuthor: !showAuthor
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToggleControl, {
          checked: showDate,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Show date", "kotahi-importer"),
          onChange: () => setAttributes({
            showDate: !showDate
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToggleControl, {
          checked: showTopic,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Show topic", "kotahi-importer"),
          onChange: () => setAttributes({
            showTopic: !showTopic
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("hr", {}), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.SelectControl, {
          value: styleType,
          label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_0__.__)("Choose style", "kotahi-importer"),
          options: [{
            label: "Bulleted list",
            value: "default"
          }, {
            label: "No bullets",
            value: "nobullets"
          }, {
            label: "Ordered list",
            value: "orderedlist"
          }, {
            label: "Blocks",
            value: "blocks"
          }],
          onChange: newStyleType => setAttributes({
            styleType: newStyleType
          })
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      ...(0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.useBlockProps)(),
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("style", {
        children: `
						.nobullets { list-style-type: none; padding-inline: 0;} 
						.orderedlist { list-style-type: decimal; }
						.blocks { list-style-type: none; display: flex; flex-wrap: wrap; margin: 0; padding: 0; gap: 1em;}
						.blocks li { display: flex; flex-direction: column; margin: 0; padding: 0; padding: 1em; border: 1px solid #ccc; border-radius: 5px; width: 40%; }
						.kotahi_topics:after { content: ", "; margin-right: 0; }
						.kotahi_author:after { content: ", "; margin-right: 0; }
						.kotahi_date:before { content: ", "; margin-right: 0;}
						.blocks .kotahi_topics:after { content: ""; }
						.blocks .kotahi_author:after { content: ""; }
						.blocks .kotahi_date:before { content: ""; }

						`
      }), showHeader && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h4", {
        style: {
          marginBottom: 0
        },
        children: blockHeader
      }), kotahiWorks && data && data.length ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("ul", {
        className: styleType,
        children: data.slice(0, Math.min(numberOfPosts || 5, data.length)).map((item, index) => {
          const linkingUrl = new URL(item.url, kotahiUrl);
          return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
            className: "kotahi_article",
            children: [showTopic && item.topics && item?.topics?.trim()?.length > 0 && styleType !== "blocks" && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
              className: "kotahi_topics",
              children: item.topics
            }), showAuthor && item.author && styleType !== "blocks" && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
              className: "kotahi_author",
              children: item.author
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("a", {
              href: linkingUrl,
              target: "_blank",
              className: "kotahi_link",
              children: item.title
            }), showAuthor && item.author && styleType === "blocks" && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
              className: "kotahi_author",
              children: item.author
            }), showDate && item.date ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
              className: "kotahi_date",
              children: item.date
            }) : ""]
          }, index);
        })
      }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
        className: "kotahi_error",
        children: "No data to show!"
      })]
    })]
  });
}

/***/ }),

/***/ "./src/save.js":
/*!*********************!*\
  !*** ./src/save.js ***!
  \*********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ save)
/* harmony export */ });
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__);
/**
 * React hook that is used to mark the block wrapper element.
 * It provides all the necessary props like the class name.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/#useblockprops
 */


/**
 * The save function defines the way in which the different attributes should
 * be combined into the final markup, which is then serialized by the block
 * editor into `post_content`.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#save
 *
 * @param {Object} props            Properties passed to the function.
 * @param {Object} props.attributes Available block attributes.
 *
 * @return {Element} Element to render.
 */

function save({
  attributes
}) {
  const {
    kotahiUrl,
    numberOfPosts,
    showAuthor,
    showDate,
    showTopic,
    showHeader,
    blockHeader,
    workingUrl
  } = attributes;
  if (!workingUrl) {
    // If we are here, we can't actually produce the block because the URL doesn't work.
    return null;
  }

  // TODO: We could implement a fallback static version of the block here? That would be saved in the post content and displayed if the API is down.

  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)("div", {
    ..._wordpress_block_editor__WEBPACK_IMPORTED_MODULE_0__.useBlockProps.save(),
    children: [showHeader && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("h4", {
      children: blockHeader
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("p", {
      class: "kotahi_loading",
      children: "Loading..."
    })]
  });
}

/***/ }),

/***/ "react":
/*!************************!*\
  !*** external "React" ***!
  \************************/
/***/ ((module) => {

module.exports = window["React"];

/***/ }),

/***/ "react/jsx-runtime":
/*!**********************************!*\
  !*** external "ReactJSXRuntime" ***!
  \**********************************/
/***/ ((module) => {

module.exports = window["ReactJSXRuntime"];

/***/ }),

/***/ "@wordpress/block-editor":
/*!*************************************!*\
  !*** external ["wp","blockEditor"] ***!
  \*************************************/
/***/ ((module) => {

module.exports = window["wp"]["blockEditor"];

/***/ }),

/***/ "@wordpress/blocks":
/*!********************************!*\
  !*** external ["wp","blocks"] ***!
  \********************************/
/***/ ((module) => {

module.exports = window["wp"]["blocks"];

/***/ }),

/***/ "@wordpress/components":
/*!************************************!*\
  !*** external ["wp","components"] ***!
  \************************************/
/***/ ((module) => {

module.exports = window["wp"]["components"];

/***/ }),

/***/ "@wordpress/i18n":
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
/***/ ((module) => {

module.exports = window["wp"]["i18n"];

/***/ }),

/***/ "./src/block.json":
/*!************************!*\
  !*** ./src/block.json ***!
  \************************/
/***/ ((module) => {

module.exports = /*#__PURE__*/JSON.parse('{"$schema":"https://schemas.wp.org/trunk/block.json","apiVersion":3,"name":"create-block/kotahi-importer","version":"0.1.0","title":"Kotahi Importer","category":"widgets","description":"Link to Kotahi articles.","example":{},"attributes":{"workingUrl":{"type":"string"},"numberOfPosts":{"type":"string"},"showHeader":{"type":"boolean"},"blockHeader":{"type":"string"},"showAuthor":{"type":"boolean"},"showDate":{"type":"boolean"},"showTopic":{"type":"boolean"},"styleType":{"type":"string"}},"supports":{"color":{"background":false,"text":true},"html":false,"typography":{"fontSize":true}},"textdomain":"kotahi-importer","editorScript":"file:./index.js","render":"file:./render.php"}');

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be isolated against other modules in the chunk.
(() => {
/*!**********************!*\
  !*** ./src/index.js ***!
  \**********************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/blocks */ "@wordpress/blocks");
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_blocks__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _edit__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./edit */ "./src/edit.js");
/* harmony import */ var _save__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./save */ "./src/save.js");
/* harmony import */ var _block_json__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./block.json */ "./src/block.json");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__);
/**
 * Registers a new block provided a unique name and an object defining its behavior.
 *
 * @see https://developer.wordpress.org/block-editor/developers/block-api/#registering-a-block
 */


/**
 * Internal dependencies
 */




/**
 * Define a custom SVG icon for the block. This icon will appear in
 * the Inserter and when the user selects the block in the Editor.
 */

const calendarIcon = /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("svg", {
  viewBox: "0 0 24 24",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": "true",
  focusable: "false",
  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("path", {
    d: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm.5 16c0 .3-.2.5-.5.5H5c-.3 0-.5-.2-.5-.5V7h15v12zM9 10H7v2h2v-2zm0 4H7v2h2v-2zm4-4h-2v2h2v-2zm4 0h-2v2h2v-2zm-4 4h-2v2h2v-2zm4 0h-2v2h2v-2z"
  })
});

/**
 * Every block starts by registering a new block type definition.
 *
 * @see https://developer.wordpress.org/block-editor/developers/block-api/#registering-a-block
 */
(0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_0__.registerBlockType)(_block_json__WEBPACK_IMPORTED_MODULE_3__.name, {
  icon: calendarIcon,
  /**
   * @see ./edit.js
   */
  edit: _edit__WEBPACK_IMPORTED_MODULE_1__["default"],
  /**
   * @see ./save.js
   */
  save: _save__WEBPACK_IMPORTED_MODULE_2__["default"]
});
})();

/******/ })()
;
//# sourceMappingURL=index.js.map
