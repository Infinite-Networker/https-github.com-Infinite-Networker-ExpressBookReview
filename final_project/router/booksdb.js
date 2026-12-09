/* Sample book database: { isbn: { author, title, reviews } } */
const books = {
  '1': {
    author: 'Jane Austen',
    title: 'Pride and Prejudice',
    reviews: {
      'jane@example.com': 'A timeless classic, witty and romantic.'
    }
  },
  '2': {
    author: 'George Orwell',
    title: 'Nineteen Eighty-Four',
    reviews: {
      'john@example.com': 'Chilling and still relevant today.'
    }
  },
  '3': {
    author: 'George Orwell',
    title: 'Animal Farm',
    reviews: {}
  },
  '4': {
    author: 'Chinua Achebe',
    title: 'Things Fall Apart',
    reviews: {
      'mary@example.com': 'A powerful story about tradition and change.'
    }
  },
  '5': {
    author: 'Chinua Achebe',
    title: 'Arrow of God',
    reviews: {}
  }
};

module.exports = books;
