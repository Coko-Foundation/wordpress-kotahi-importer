/**
 * React hook that is used to mark the block wrapper element.
 * It provides all the necessary props like the class name.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/#useblockprops
 */
import { useBlockProps } from "@wordpress/block-editor";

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
export default function save({ attributes }) {
  const {
    kotahiUrl,
    numberOfPosts,
    showAuthor,
    showDate,
    showTopic,
    showHeader,
    blockHeader,
    workingUrl,
  } = attributes;

  if (!workingUrl) {
    // If we are here, we can't actually produce the block because the URL doesn't work.
    return null;
  }

  // TODO: We could implement a fallback static version of the block here? That would be saved in the post content and displayed if the API is down.

  return (
    <div {...useBlockProps.save()}>
      {showHeader && <h4>{blockHeader}</h4>}
      <p class="kotahi_loading">Loading...</p>
    </div>
  );
}
