interface Line {
  from: 'friend' | 'you'
  text: string
}

interface Friend {
  name: string
  username: string
  read: Line[]
  unread: string[]
}

const friend = (text: string): Line => ({ from: 'friend', text })
const you = (text: string): Line => ({ from: 'you', text })

export const ASKING = { name: 'Nina Park', username: 'ninapark' }

export const STRANGER = { name: 'Leo Grant', username: 'leogrant' }

export const FRIENDS: Friend[] = [
  { name: 'Ruth Bloom', username: 'ruthbloom', read: [], unread: [] },
  {
    name: 'Omar Haddad',
    username: 'omar_h',
    read: [friend('We are out of toilet paper'), you('I used the last of it'), friend('I know')],
    unread: [],
  },
  {
    name: 'Priya Shah',
    username: 'priya',
    read: [you('Do you ever just sit there after you are done'), friend('That is the best part')],
    unread: [],
  },
  {
    name: 'Tomás Rivera',
    username: 'tomas_r',
    read: [you('How is the new place'), friend('The bathroom has a window')],
    unread: ['Someone just walked past the window'],
  },
  {
    name: 'Dev Patel',
    username: 'devpatel',
    read: [friend('Meeting in five'), you('I will be a while')],
    unread: ['They started without you'],
  },
  {
    name: 'Maya Flores',
    username: 'mayaflores',
    read: [
      you('At work until five'),
      friend('Go to the third floor'),
      friend('Trust me'),
      you('Walking there now'),
    ],
    unread: ['Third floor bathroom has a bidet now', 'It has a REMOTE', 'Are you there yet'],
  },
]
