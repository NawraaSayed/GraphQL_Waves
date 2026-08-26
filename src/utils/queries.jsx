export const USER_INFO_QUERY = `
  {
    user {
      id
      login
      auditRatio
      firstName
      lastName
      email
      campus
      attrs
    }
  }
`

export const ROOT_EVENT_QUERY = `
  query ($userId: Int!, $campus: String!) {
    event(
      where: {
        campus: { _eq: $campus }
        usersRelation: { userId: { _eq: $userId } }
        objectId: { _is_null: false }
        parentId: { _is_null: true }
      }
    ) {
      id
      path
      object {
        type
      }
    }
  }
`

export const LEVEL_QUERY = `
  query ($userId: Int!, $eventId: Int!) {
    transaction(
      limit: 1
      order_by: { amount: desc }
      where: {
        userId: { _eq: $userId }
        type: { _eq: "level" }
        eventId: { _eq: $eventId }
      }
    ) {
      amount
    }
  }
`

export const SKILLS_QUERY = `
  query ($userId: Int!) {
    transaction(
      where: {
        userId: { _eq: $userId }
        type: { _ilike: "skill_%" }
      }
    ) {
      type
      amount
    }
  }
`

export const XP_QUERY = `
  query ($userId: Int!) {
    transaction(
      where: {
        userId: { _eq: $userId }
        type: { _eq: "xp" }
        _or: [
          { object: { type: { _in: ["project", "piscine"] } } }
          { path: { _ilike: "/bahrain/bh-module/checkpoint/%" } }
        ]
      }
    ) {
      amount
      createdAt
      object {
        name
      }
    }
  }
`

export const RESULTS_QUERY = `
  query ($userId: Int!) {
    result(
      where: {
        userId: { _eq: $userId }
        object: { type: { _eq: "exercise" } }
      }
    ) {
      id
      grade
      object {
        name
      }
    }
  }
`


export const PROGRESS_QUERY = `
  query ($userId: Int!) {
    progress(
      where: {
        userId: { _eq: $userId }
        object: { type: { _eq: "project" } }
      }
    ) {
      id
      grade
      isDone
      object {
        name
      }
    }
  }
`
