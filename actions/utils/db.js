'use strict'

// CREATE - Insert one document
async function addDocumentToCollection(client, collectionName, document, options = {}) {
  try {
    const collection = client.collection(collectionName)

    return await collection.insertOne(document, options)
  } catch (error) {
    console.error('Insert document error:', error.message)
    throw error
  }
}

// CREATE - Insert multiple documents
async function addDocumentsToCollection(client, collectionName, documents, options = {}) {
  try {
    if (!Array.isArray(documents) || documents.length === 0) {
      throw new Error('Documents must be a non-empty array')
    }

    const collection = client.collection(collectionName)

    return await collection.insertMany(documents, options)
  } catch (error) {
    console.error('Insert documents error:', error.message)
    throw error
  }
}

// READ - Find one document
async function getDocumentFromCollection(connection, collection, filter) {
  try {
    return await connection.collection(collection).findOne(filter)
  } catch (error) {
    if (
      error.message?.includes('Document not found') ||
      error.statusCode === 404
    ) {
      return null
    }

    throw error
  }
}


// READ - Find multiple documents with optional pagination and sorting
async function getDocumentsFromCollection(
  client,
  collectionName,
  query = {},
  options = {}
) {
  try {
    const { projection, sort, skip, limit } = options

    let result = client.collection(collectionName).find(query)

    if (projection) result = result.project(projection)
    if (sort) result = result.sort(sort)
    if (skip !== undefined) result = result.skip(skip)
    if (limit !== undefined) result = result.limit(limit)

    return await result.toArray()

  } catch (error) {
    console.error('Get documents error:', error.message)
    throw error
  }
}

// READ - Count documents
async function countDocumentsInCollection(client, collectionName, query = {}) {
  try {
    const collection = client.collection(collectionName)

    return await collection.countDocuments(query)
  } catch (error) {
    console.error('Count documents error:', error.message)
    throw error
  }
}

// UPDATE - Update one document and return updated document
async function updateDocumentInCollection(client, collectionName, query, updates) {
  try {
    const collection = client.collection(collectionName)

    return await collection.findOneAndUpdate(
      query,
      {
        $set: {
          ...updates,
          updatedAt: new Date().toISOString()
        }
      },
      {
        returnDocument: 'after'
      }
    )
  } catch (error) {
    console.error('Update document error:', error.message)
    throw error
  }
}

// UPDATE - Update multiple documents
async function updateDocumentsInCollection(client, collectionName, query, updates) {
  try {
    const collection = client.collection(collectionName)

    return await collection.updateMany(
      query,
      {
        $set: {
          ...updates,
          updatedAt: new Date().toISOString()
        }
      }
    )
  } catch (error) {
    console.error('Update documents error:', error.message)
    throw error
  }
}

// DELETE - Delete one document
async function deleteDocumentFromCollection(client, collectionName, query) {
  try {
    const collection = client.collection(collectionName)

    return await collection.deleteOne(query)
  } catch (error) {
    console.error('Delete document error:', error.message)
    throw error
  }
}

// DELETE - Delete multiple documents
async function deleteDocumentsFromCollection(client, collectionName, query) {
  try {
    if (!query || typeof query !== 'object' ||
        Array.isArray(query) || Object.keys(query).length === 0) {
      throw new Error('A non-empty query is required for bulk deletion')
    }

    const collection = client.collection(collectionName)

    return await collection.deleteMany(query)
  } catch (error) {
    console.error('Delete documents error:', error.message)
    throw error
  }
}

// DELETE - Find and delete one document
async function findAndDeleteDocument(client, collectionName, query) {
  try {
    const collection = client.collection(collectionName)

    return await collection.findOneAndDelete(query)
  } catch (error) {
    console.error('Find and delete error:', error.message)
    throw error
  }
}

module.exports = {
  addDocumentToCollection,
  addDocumentsToCollection,
  getDocumentFromCollection,
  getDocumentsFromCollection,
  countDocumentsInCollection,
  updateDocumentInCollection,
  updateDocumentsInCollection,
  deleteDocumentFromCollection,
  deleteDocumentsFromCollection,
  findAndDeleteDocument
}