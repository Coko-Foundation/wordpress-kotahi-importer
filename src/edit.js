/**
 * Retrieves the translation of text.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-i18n/
 */
import { __ } from '@wordpress/i18n'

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
import { InspectorControls, useBlockProps } from '@wordpress/block-editor'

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
} from '@wordpress/components'

/**
 * Imports the useEffect React Hook. This is used to set an attribute when the
 * block is loaded in the Editor.
 *
 * @see https://react.dev/reference/react/useEffect
 */
import { useEffect, useState } from 'react'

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

// const defaultKotahiUrl = 'https://flax.fly.dev/journal/'
const defaultKotahiServerUrl = 'https://kotahi-server-test.fly.dev'

const defaultHeader = 'Latest articles from Kotahi:'

const makeAPICall = async ({
  graphQLQuery,
  updatedRequestData,
  group,
  url,
}) => {
  const headers = {
    'Content-Type': 'application/json',
    'group-id': group.id,
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(graphQLQuery),
    })

    const responseData = await response.json()

    return responseData
  } catch (err) {
    console.error('Error while making a API call.', {
      err,
    })

    return false
  }
}

const getGroupsFromKotahiApi = async serverUrl => {
  try {
    const graphQLQuery = {
      query: `query groups {
			groups {
				id
				name
				configs {
					active
					flaxSiteUrl
				}
			}
		}`,
    }

    const { data } = await makeAPICall({
      graphQLQuery,
      group: { id: '' },
      url: `${serverUrl}/graphql`,
    })

    return data
  } catch (error) {
    console.error('Error fetching groups!', error)
    return { success: false, data: [] }
  }
}

const getPublishedManuscriptsForGroup = async (groupId, serverUrl) => {
  try {
    const graphQLQuery = {
      query: `query GetPublishedManuscripts($groupId: ID!) {
			publishedManuscripts(groupId: $groupId) {
				manuscripts {
				id
				published
				submission
				authors {
					firstName
					lastName
				}
				shortId
				}
			}
		}`,
      variables: { groupId },
    }

    const { data } = await makeAPICall({
      graphQLQuery,
      group: { id: groupId },
      url: `${serverUrl}/graphql`,
    })

    return data
  } catch (error) {
    console.error('Error fetching published articles for group!', error)
    return { success: false, data: [] }
  }
}

const getDataFromUrl = async url => {
  try {
    let graphQLQuery = {
      query: `query groups {
		  groups {
					id
					name
		  }
		}`,
    }
    await makeAPICall({
      graphQLQuery,
      group: { id: '' },
      url: 'http://localhost:3000/graphql',
    })

    const response = await fetch(url)
    const htmlString = await response.text()
    var doc = new DOMParser().parseFromString(htmlString, 'text/html')

    const articles = doc.querySelectorAll('article')
    const data = Array.from(articles).flatMap(article => {
      const articleTitleElement = article.querySelector('.article-title a')

      if (articleTitleElement) {
        const title = articleTitleElement.textContent
        const articleUrl = articleTitleElement.getAttribute('href')
        const author =
          article.querySelector('.author-name')?.textContent || null
        const date = article.querySelector('time')?.textContent || null

        return { url: articleUrl, title, author, date }
      }

      // might be iplaces
      const iPlacesList = article.querySelector('ul.journal-issue-list')

      if (iPlacesList) {
        return Array.from(iPlacesList.querySelectorAll('li')).map(li => {
          const titleElement = li.querySelector('h3 a')
          const authorElements = li.querySelectorAll('.author-name')
          const authors = Array.from(authorElements).map(
            author => author.textContent,
          )

          return {
            url: titleElement?.getAttribute('href') || null,
            title: titleElement?.textContent || null,
            author: authors.join(', '),
            date: li.querySelector('time')?.textContent || null,
          }
        })
      }

      return []
    })
    return { success: true, data }
  } catch (error) {
    console.error('Error fetching!', error)
    return { success: false, data: [] }
  }
}

const getCollections = async () => {
  const collectionNames = []
  // TODO: fetch collectionNames from Kotahi GraphQL API
  return collectionNames
}

const getTopics = async () => {
  const topicNames = []
  // TODO: fetch topics from from Kotahi GraphQL API
  return topicNames
}

const parseDate = input => {
  console.log('parsing', input)
  if (!input || typeof input !== 'string') return null

  const rawDate = new Date(input)

  if (isNaN(rawDate.getTime())) {
    return null
  }

  return rawDate.toISOString()
}

export default function Edit({ attributes, setAttributes }) {
  const {
    // kotahiUrl,
    blockHeader,
    collectionName,
    data,
    flaxUrl,
    groupId,
    groups,
    kotahiServerUrl,
    limitNumberOfPosts,
    numberOfPosts,
    orderBy,
    showAuthor,
    showHeader,
    showDate,
    styleType,
    topicName,
    useCollection,
    useTopic,
    workingUrl,
  } = attributes

  const [kotahiWorks, setKotahiWorks] = useState(Boolean(workingUrl))
  const [status, setStatus] = useState('Check')
  const [collectionNames, setCollectionNames] = useState([])
  const [topicNames, setTopicNames] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    // Is there a better way to do this?
    if (limitNumberOfPosts && !numberOfPosts) {
      setAttributes({ numberOfPosts: 5 })
    }

    if (!kotahiServerUrl && !workingUrl) {
      setAttributes({ kotahiServerUrl: defaultKotahiServerUrl })
    }

    if (workingUrl) {
      setAttributes({ kotahiServerUrl: workingUrl })
      setStatus('Recheck')
    }

    if (!blockHeader) {
      setAttributes({ blockHeader: defaultHeader })
    }
  }, [numberOfPosts, data, workingUrl, setStatus, setAttributes, blockHeader])

  useEffect(() => {
    const handleGetPublishedManuscripts = async () => {
      const { publishedManuscripts } = await getPublishedManuscriptsForGroup(
        groupId,
        workingUrl,
      )

      const { manuscripts } = publishedManuscripts

      const parsedMannuscripts = manuscripts.map(manuscript => {
        const { published, shortId, submission } = manuscript

        const parsedSubmission = JSON.parse(submission)

        const {
          $authors: authors,
          $doi: doi,
          status,
          version,
          datePublished,
        } = parsedSubmission

        const fullAuthorList =
          authors?.map(author => `${author.firstName} ${author.lastName}`) || []

        const parsedAuthors =
          fullAuthorList.length > 1
            ? `${fullAuthorList[0]} et al.`
            : fullAuthorList.join(', ')

        return {
          title: parsedSubmission.$title,
          url: `${shortId}/index.html`,
          author: parsedAuthors,
          date: parseDate(datePublished || published),
          doi,
          status,
          version,
        }
      })

      const selectedGroup = groups.find(g => g.id === groupId)
      const activeConfig = selectedGroup.configs.find(c => c.active)

      setAttributes({ data: parsedMannuscripts })
      setAttributes({
        flaxUrl: `${activeConfig?.flaxSiteUrl || ''}/${
          selectedGroup.label
        }/articles/`,
      })
    }

    handleGetPublishedManuscripts()
  }, [groupId])

  useEffect(() => {
    const handleGetCollections = async () => {
      const newCollectionNames = await getCollections()
      return newCollectionNames
    }
    if (useCollection) {
      console.log('Looking for collections!')
      const newCollectionNames = handleGetCollections()
      if (newCollectionNames.length) {
        console.log('Collections found: ', newCollectionNames)
        setCollectionNames(newCollectionNames)
      } else {
        console.log('No collections found.')
        setCollectionNames([])
        // Turn this on if you wnat to disable the selector when no collections are found
        // setAttributes({ useCollection: false });
      }
    }
  }, [useCollection])

  useEffect(() => {
    const handleGetTopics = async () => {
      const newTopicNames = await getTopics()
      return newTopicNames
    }
    if (useTopic) {
      console.log('Looking for topics!')
      const newTopicNames = handleGetTopics()
      if (newTopicNames.length) {
        console.log('Topics found: ', newTopicNames)
        setTopicNames(newTopicNames)
      } else {
        console.log('No topics found.')
        setTopicNames([])
        // Turn this on if you wnat to disable the selector when no topics are found
        // setAttributes({ useTopic: false });
      }
    }
  }, [useTopic])

  return (
    <>
      <InspectorControls>
        <PanelBody title={__('Settings', 'kotahi-importer')}>
          {/* <div style={{ display: 'flex', alignItems: 'center' }}>
            <TextControl
              label={__('Flax URL', 'kotahi-importer')}
              value={kotahiUrl}
              onChange={value => {
                setMessage('')
                setAttributes({ kotahiUrl: value })
              }}
            />
            <Button
              variant="secondary"
              style={{ marginLeft: '1em', height: '30px' }}
              onClick={async () => {
                setMessage('')
                setStatus('Loading...')
                getDataFromUrl(kotahiUrl).then(result => {
                  if (result.success) {
                    setAttributes({ data: result.data })
                    setAttributes({ workingUrl: kotahiUrl })
                    setStatus('Recheck')
                    setKotahiWorks(true)
                    // TODO: this should also get topics and collections!
                  } else {
                    setStatus('Check')
                    setMessage('URL failed.')
                  }
                })
                // setTimeout(() => {
                //   setAttributes({ workingUrl: kotahiUrl });
                //   setStatus("Recheck");
                // }, 1000);
              }}
            >
              {status}
            </Button>
          </div> */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <TextControl
              label={__('Kotahi Server URL', 'kotahi-importer')}
              value={kotahiServerUrl}
              onChange={value => {
                setMessage('')
                setAttributes({ kotahiServerUrl: value })
              }}
            />
            <Button
              variant="secondary"
              style={{ marginLeft: '1em', height: '30px' }}
              onClick={async () => {
                setMessage('')
                setStatus('Loading...')
                getGroupsFromKotahiApi(kotahiServerUrl)
                  .then(({ groups: kotahiGroups }) => {
                    if (kotahiGroups) {
                      setAttributes({
                        groups: kotahiGroups.map(g => ({
                          label: g.name,
                          value: g.id,
                          ...g,
                        })),
                      })
                      setAttributes({ workingUrl: kotahiServerUrl })
                      setStatus('Recheck')
                      setKotahiWorks(true)

                      if (kotahiGroups.length === 1) {
                        setAttributes({
                          groupId: groups[0].id,
                        })
                      }
                    } else {
                      setStatus('Check')
                      setMessage(
                        'Server URL failed. Is this Wordpress URL whitelisted?',
                      )
                    }
                  })
                  .catch(getGroupsError => {
                    console.error('Error fetching groups:', getGroupsError)

                    setStatus('Check')
                    setMessage(
                      'Server URL failed. Is this Wordpress URL whitelisted?',
                    )
                  })
                // getDataFromUrl(kotahiUrl).then(result => {
                //   if (result.success) {
                //     setAttributes({ data: result.data })
                //     setAttributes({ workingUrl: kotahiUrl })
                //     setStatus('Recheck')
                //     setKotahiWorks(true)
                //     // TODO: this should also get topics and collections!
                //   } else {
                //     setStatus('Check')
                //     setMessage('URL failed.')
                //   }
                // })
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
            <p className="message" style={{ color: 'red', marginTop: '-20px' }}>
              {message}
            </p>
          )}
          {!!groups?.length && (
            <SelectControl
              value={groupId}
              label={__('Choose group', 'kotahi-importer')}
              options={[
                {
                  disabled: !!groupId,
                  label: 'Select a group',
                  value: undefined,
                },
                ...groups,
              ]}
              onChange={newGroup =>
                setAttributes({
                  groupId: newGroup,
                })
              }
            />
          )}
          <ToggleControl
            checked={useTopic}
            label={__('Use topic', 'kotahi-importer')}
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
                label={__('Choose topic', 'kotahi-importer')}
                options={topicNames.map(thsiTopicName => {
                  return { label: thsiTopicName, value: thsiTopicName }
                })}
                onChange={newTopicName =>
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
            label={__('Use collection', 'kotahi-importer')}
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
                label={__('Choose collection', 'kotahi-importer')}
                options={collectionNames.map(thisCollectionName => {
                  return {
                    label: thisCollectionName,
                    value: thisCollectionName,
                  }
                })}
                onChange={newCollectionName =>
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
            label={__('Show header', 'kotahi-importer')}
            onChange={() =>
              setAttributes({
                showHeader: !showHeader,
              })
            }
          />
          {showHeader && (
            <TextControl
              label={__('header', 'kotahi-importer')}
              value={blockHeader}
              onChange={value => setAttributes({ blockHeader: value })}
            />
          )}
          <ToggleControl
            checked={limitNumberOfPosts}
            label={__('Limit number of posts', 'kotahi-importer')}
            onChange={() =>
              setAttributes({ limitNumberOfPosts: !limitNumberOfPosts })
            }
          />
          {limitNumberOfPosts && (
            <TextControl
              label={__('Max number of posts to show', 'kotahi-importer')}
              min={0}
              onChange={value =>
                setAttributes({
                  numberOfPosts: value,
                })
              }
              type="number"
              value={numberOfPosts}
            />
          )}
          <ToggleControl
            checked={showAuthor}
            label={__('Show author', 'kotahi-importer')}
            onChange={() =>
              setAttributes({
                showAuthor: !showAuthor,
              })
            }
          />
          <ToggleControl
            checked={showDate}
            label={__('Show date', 'kotahi-importer')}
            onChange={() =>
              setAttributes({
                showDate: !showDate,
              })
            }
          />
          <hr />
          <SelectControl
            value={styleType}
            label={__('Choose style', 'kotahi-importer')}
            options={[
              { label: 'Bulleted list', value: 'default' },
              { label: 'No bullets', value: 'nobullets' },
              { label: 'Ordered list', value: 'orderedlist' },
              { label: 'Blocks', value: 'blocks' },
            ]}
            onChange={newStyleType =>
              setAttributes({
                styleType: newStyleType,
              })
            }
          />
          <SelectControl
            value={orderBy}
            label={__('Order by', 'kotahi-importer')}
            options={[
              { label: 'Ascending', value: 'ascending' },
              { label: 'Descending', value: 'descending' },
            ]}
            onChange={newDirection =>
              setAttributes({
                orderBy: newDirection,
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
						.kotahi_author:after { content: ", "; margin-right: 0; }
						.kotahi_date:before { content: ", "; margin-right: 0;}
						.blocks .kotahi_author:after { content: ""; }
						.blocks .kotahi_date:before { content: ""; }

						`}
        </style>
        {showHeader && <h4 style={{ marginBottom: 0 }}>{blockHeader}</h4>}
        {kotahiWorks && data && data.length ? (
          <ul className={styleType}>
            {data
              .slice(
                0,
                limitNumberOfPosts
                  ? Math.min(numberOfPosts, data.length)
                  : data.length,
              )
              .sort((a, b) => {
                const aFormatted = a?.date ? new Date(a.date).getTime() : 0
                const bFormatted = b?.date ? new Date(b.date).getTime() : 0
                return orderBy === 'ascending'
                  ? aFormatted - bFormatted
                  : bFormatted - aFormatted
              })
              .map((item, index) => {
                const linkingUrl = new URL(item.url, flaxUrl)
                return (
                  <li key={index} className="kotahi_article">
                    {showAuthor && item.author && styleType !== 'blocks' && (
                      <span className="kotahi_author">{item.author}</span>
                    )}
                    <a
                      href={linkingUrl}
                      target="_blank"
                      className="kotahi_link"
                    >
                      {item.title}
                    </a>
                    {showAuthor && item.author && styleType === 'blocks' && (
                      <span className="kotahi_author">{item.author}</span>
                    )}
                    {item.version && (
                      <span className="kotahi_version">
                        Version {item.version}
                      </span>
                    )}
                    {item.doi && <span className="kotahi_doi">{item.doi}</span>}
                    {showDate && item.date ? (
                      <span className="kotahi_date">
                        {new Date(item.date).toLocaleString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    ) : (
                      ''
                    )}
                    {item.status && (
                      <span className="kotahi_status">{item.status}</span>
                    )}
                  </li>
                )
              })}
          </ul>
        ) : (
          <p className="kotahi_error">No data to show!</p>
        )}
      </div>
    </>
  )
}
