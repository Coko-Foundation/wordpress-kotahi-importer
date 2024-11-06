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

const defaultKotahiUrl = "https://kotahidev.cloud68.co/kotahi/";

const defaultHeader = "Latest articles from Kotahi:";

const getDataFromUrl = async (url) => {
  try {
    const response = await fetch(url);
    const htmlString = await response.text();
    var doc = new DOMParser().parseFromString(htmlString, "text/html");
    const articles = doc.querySelectorAll("article");
    const data = Array.from(articles).map((article) => {
      // console.log(article);
      const articleUrl = article
        .querySelector(".article-title a")
        .getAttribute("href");
      const title = article.querySelector(".article-title a").textContent;
      const author = article.querySelector(".author-name").textContent;
      const topics = article.querySelector(".topics").textContent;
      const date = article.querySelector("time").textContent;
      return { url: articleUrl, title, author, date, topics };
    });
    return { success: true, data };
  } catch (error) {
    console.error("Error fetching!", error);
    return { success: false, data: [] };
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
    useTopic,
    collectionName,
    topicName,
  } = attributes;

  const [kotahiWorks, setKotahiWorks] = useState(Boolean(workingUrl));
  const [status, setStatus] = useState("Check");
  const [collectionNames, setCollectionNames] = useState([]);
  const [topicNames, setTopicNames] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Is there a better way to do this?
    if (!numberOfPosts) {
      setAttributes({ numberOfPosts: 5 });
    }

    if (!kotahiUrl && !workingUrl) {
      setAttributes({ kotahiUrl: defaultKotahiUrl });
    }

    if (workingUrl) {
      setAttributes({ kotahiUrl: workingUrl});
      setStatus("Recheck");
    }

    if (!blockHeader) {
      setAttributes({ blockHeader: defaultHeader });
    }
  }, [numberOfPosts, data, workingUrl, setStatus, setAttributes, blockHeader]);

  useEffect(() => {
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

  useEffect(() => {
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

  return (
    <>
      <InspectorControls>
        <PanelBody title={__("Settings", "kotahi-importer")}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <TextControl
              label={__("Flax URL", "kotahi-importer")}
              value={kotahiUrl}
              onChange={(value) => {
                setMessage("");
                setAttributes({ kotahiUrl: value });
              }}
            />
            <Button
              variant="secondary"
              style={{ marginLeft: "1em", height: "30px" }}
              onClick={async () => {
                setMessage("");
                setStatus("Loading...");
                getDataFromUrl(kotahiUrl).then((result) => {
                  if (result.success) {
                    setAttributes({ data: result.data });
                    setAttributes({ workingUrl: kotahiUrl });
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
            checked={useTopic}
            label={__("Use topic", "kotahi-importer")}
            onChange={() =>
              setAttributes({
                useTopic: !useTopic,
              })
            }
          />
          {useTopic &&
            (topicNames.length ? (
              <SelectControl
                value={topicName}
                label={__("Choose topic", "kotahi-importer")}
                options={topicNames.map((thsiTopicName) => {
                  return { label: thsiTopicName, value: thsiTopicName };
                })}
                onChange={(newTopicName) =>
                  setAttributes({
                    topicName: newTopicName,
                  })
                }
              />
            ) : (
              <p>No topics found!</p>
            ))}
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
