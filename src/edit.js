/**
 * Retrieves the translation of text.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-i18n/
 */
import { __ } from "@wordpress/i18n";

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
import { InspectorControls, useBlockProps } from "@wordpress/block-editor";

/**
 * Imports the necessary components that will be used to create
 * the user interface for the block's settings.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/components/panel/#panelbody
 * @see https://developer.wordpress.org/block-editor/reference-guides/components/text-control/
 * @see https://developer.wordpress.org/block-editor/reference-guides/components/toggle-control/
 */
import {
  PanelBody,
  TextControl,
  ToggleControl,
  SelectControl,
  Button,
  Tooltip,
} from "@wordpress/components";

/**
 * Imports the useEffect React Hook. This is used to set an attribute when the
 * block is loaded in the Editor.
 *
 * @see https://react.dev/reference/react/useEffect
 */
import { useEffect, useState } from "react";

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

const defaultHeader = "Latest articles from Kotahi:";

const getCollections = async (url) => {
  try {
    const response = await fetch(
      `${url}api/collections.json?_=${new Date().getTime()}`,
      {
        mode: "cors",
      }
    );
    const result = await response.json();
    const collectionsList = result.collections

    return collectionsList;
  } catch (error) {
    console.error("Error fetching data:", error);
  }
};

const getDataFromUrl = async (url, useCollection, collectionName) => {
  try {
    let manuscriptIds = [];
    let collection;
    if (useCollection) {
      const collections = await getCollections(url);
      collection = collections.find(
        (collection) => collection.formData.title === collectionName
      );
      manuscriptIds = collection.manuscripts.map((manuscript) => manuscript.id);
      // console.log(collection, collectionName, manuscriptIds);
    }

    let articles = [];
    const response = await fetch(
      `${url}api/articles.json?_=${new Date().getTime()}`,
      {
        mode: "cors",
      }
    );

    const result = await response.json();
    // console.log(manuscriptIds)
    articles = collection
      ? result.articles.filter((article) => manuscriptIds.includes(article.id))
      : result.articles;

    const data = articles.map((article) => {
      // console.log('article', article);
      const articleUrl = `${url}/articles/${article.shortId}/index.html`;
      const title = article.headerInfo.title;
      const author = article.headerInfo.authorNames
        ? article.headerInfo.authorNames
            .map((author) => `${author.firstName} ${author.lastName}`)
            .join(",")
        : "";
      const topics = article.headerInfo.topics;
      const getDate = new Date(article.headerInfo.publishedOn);
      const date = getDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      return { url: articleUrl, title, author, date, topics };
    });
    return { success: true, data };
  } catch (error) {
    console.error("Error fetching!", error);
    return { success: false, data: [] };
  }
};

export default function Edit({ attributes, setAttributes }) {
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
    collectionName,
  } = attributes;

  // console.log(kotahiUrl)

  const [kotahiWorks, setKotahiWorks] = useState(Boolean(workingUrl));
  const [status, setStatus] = useState("Check");
  const [collectionNames, setCollectionNames] = useState([]);
  const [message, setMessage] = useState("");

  const setCollections = async (url) => {
    let collectionNames = [];
    if (url) {
      try {
        const collections = await getCollections(url);
        if (collections) {
          collectionNames = collections.map(
            (collection) => collection.formData.title
          );

          if (collectionNames.length) {
            // console.log("Collections found: ", collectionNames);
            if (collectionName) {
              setCollectionNames(collectionNames);
            } else {
              setCollectionNames(collectionNames);
              setAttributes({ collectionName: collectionNames[0]})
            }
          } else {
            console.log("No collections found.");
            setCollectionNames([]);
            // Turn this on if you wnat to disable the selector when no collections are found
            // setAttributes({ useCollection: false });
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    }
  };

  useEffect(() => {
    // Is there a better way to do this?
    if (!numberOfPosts) {
      setAttributes({ numberOfPosts: 5 });
    }

    if (workingUrl) {
      setAttributes({ kotahiUrl: workingUrl });
      setStatus("Recheck");
    }

    if (!blockHeader) {
      setAttributes({ blockHeader: defaultHeader });
    }

    if (useCollection && collectionName) {
      setCollections(kotahiUrl)
    }
  }, [numberOfPosts, data, workingUrl, setStatus, setAttributes, blockHeader]);

  useEffect(() => {
    if (useCollection && kotahiUrl) {
      console.log("Looking for collections!");
      setCollections(kotahiUrl);
    }
  }, [useCollection]);

  return (
    <>
      <InspectorControls>
        <PanelBody title={__("Settings", "kotahi-importer")}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <Tooltip text="https://flax-domain/group-name/">
              <TextControl
                label={__("Flax URL", "kotahi-importer")}
                value={kotahiUrl}
                placeholder="https://flax-domain/group-name/"
                onChange={(value) => {
                  setMessage("");
                  setAttributes({ kotahiUrl: value });
                }}
              />
            </Tooltip>
            <Button
              variant="secondary"
              style={{ marginLeft: "1em", height: "30px" }}
              onClick={async () => {
                setMessage("");
                setStatus("Loading...");
                getDataFromUrl(kotahiUrl, useCollection, collectionName).then(
                  (result) => {
                    if (result.success) {
                      setAttributes({ data: result.data });
                      setAttributes({ workingUrl: kotahiUrl });
                      setStatus("Recheck");
                      setKotahiWorks(true);
                    } else {
                      setStatus("Check");
                      setMessage("URL failed.");
                    }
                  }
                );
                // setTimeout(() => {
                //   setAttributes({ workingUrl: kotahiUrl });
                //   setStatus("Recheck");
                // }, 1000);
              }}
            >
              {status}
            </Button>
          </div>
          {message && (
            <p className="message" style={{ color: "red", marginTop: "-20px" }}>
              {message}
            </p>
          )}
          <ToggleControl
            checked={useCollection}
            label={__("Use collection", "kotahi-importer")}
            onChange={() =>
              setAttributes({
                useCollection: !useCollection,
              })
            }
          />
          {useCollection &&
            (collectionNames.length ? (
              <SelectControl
                value={collectionName}
                label={__("Choose collection", "kotahi-importer")}
                options={collectionNames.map((thisCollectionName) => {
                  return {
                    label: thisCollectionName,
                    value: thisCollectionName,
                  };
                })}
                onChange={(newCollectionName) =>
                  setAttributes({
                    collectionName: newCollectionName,
                  })
                }
              />
            ) : (
              <p>No collections found!</p>
            ))}
          <hr />
          <ToggleControl
            checked={showHeader}
            label={__("Show header", "kotahi-importer")}
            onChange={() =>
              setAttributes({
                showHeader: !showHeader,
              })
            }
          />
          {showHeader && (
            <TextControl
              label={__("header", "kotahi-importer")}
              value={blockHeader}
              onChange={(value) => setAttributes({ blockHeader: value })}
            />
          )}
          <TextControl
            label={__("Max number of posts to show", "kotahi-importer")}
            value={numberOfPosts}
            type="number"
            onChange={(value) =>
              setAttributes({
                numberOfPosts: value,
              })
            }
          />
          <ToggleControl
            checked={showAuthor}
            label={__("Show author", "kotahi-importer")}
            onChange={() =>
              setAttributes({
                showAuthor: !showAuthor,
              })
            }
          />
          <ToggleControl
            checked={showDate}
            label={__("Show date", "kotahi-importer")}
            onChange={() =>
              setAttributes({
                showDate: !showDate,
              })
            }
          />
          <ToggleControl
            checked={showTopic}
            label={__("Show topic", "kotahi-importer")}
            onChange={() =>
              setAttributes({
                showTopic: !showTopic,
              })
            }
          />
          <hr />
          <SelectControl
            value={styleType}
            label={__("Choose style", "kotahi-importer")}
            options={[
              { label: "Bulleted list", value: "default" },
              { label: "No bullets", value: "nobullets" },
              { label: "Ordered list", value: "orderedlist" },
              { label: "Blocks", value: "blocks" },
            ]}
            onChange={(newStyleType) =>
              setAttributes({
                styleType: newStyleType,
              })
            }
          />
        </PanelBody>
      </InspectorControls>
      <div {...useBlockProps()}>
        <style>
          {`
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

						`}
        </style>
        {showHeader && <h4 style={{ marginBottom: 0 }}>{blockHeader}</h4>}
        {kotahiWorks && data && data.length ? (
          <ul className={styleType}>
            {data
              .slice(0, Math.min(numberOfPosts || 5, data.length))
              .map((item, index) => {
                const linkingUrl = new URL(item.url, kotahiUrl);
                return (
                  <li key={index} className="kotahi_article">
                    {showTopic &&
                      item.topics &&
                      item?.topics?.trim()?.length > 0 &&
                      styleType !== "blocks" && (
                        <span className="kotahi_topics">{item.topics}</span>
                      )}
                    {showAuthor && item.author && styleType !== "blocks" && (
                      <span className="kotahi_author">{item.author}</span>
                    )}
                    <a
                      href={linkingUrl}
                      target="_blank"
                      className="kotahi_link"
                    >
                      {item.title}
                    </a>
                    {showAuthor && item.author && styleType === "blocks" && (
                      <span className="kotahi_author">{item.author}</span>
                    )}
                    {showDate && item.date ? (
                      <span className="kotahi_date">{item.date}</span>
                    ) : (
                      ""
                    )}
                  </li>
                );
              })}
          </ul>
        ) : (
          <p className="kotahi_error">No data to show!</p>
        )}
      </div>
    </>
  );
}
