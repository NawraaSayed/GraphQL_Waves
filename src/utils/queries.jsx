export const USER_INFO_QUERY = `
  {
    user {
      id
      login
      auditRatio
    }
  }
`

export const XP_QUERY = `
  query ($userId: Int!, $type: String!) {
    transaction(where: { userId: { _eq: $userId }, type: { _eq: $type } }) {
      amount
      createdAt
    }
  }
`

export const RESULTS_QUERY = `
  query ($userId: Int!) {
    result(where: { userId: { _eq: $userId } }) {
      id
      grade
      user {
        id
        login
      }
    }
  }
`
