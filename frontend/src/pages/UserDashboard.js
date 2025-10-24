import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { booksAPI, borrowAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const UserDashboard = () => {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [myBooks, setMyBooks] = useState({ activeBorrows: [], returnedBorrows: [] });
  const [overdueBooks, setOverdueBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [genres, setGenres] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchBooks();
    fetchMyBooks();
    fetchOverdueBooks();
    fetchGenres();
  }, [currentPage, searchTerm, selectedGenre]);

  const fetchBooks = async () => {
    try {
      const params = {
        page: currentPage,
        limit: 12,
        search: searchTerm,
        genre: selectedGenre
      };
      const response = await booksAPI.getAll(params);
      setBooks(response.data.books);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      toast.error('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBooks = async () => {
    try {
      const response = await borrowAPI.myBooks();
      setMyBooks(response.data);
    } catch (error) {
      console.error('Failed to fetch my books:', error);
    }
  };

  const fetchOverdueBooks = async () => {
    try {
      const response = await borrowAPI.overdue();
      setOverdueBooks(response.data.overdueBooks);
    } catch (error) {
      console.error('Failed to fetch overdue books:', error);
    }
  };

  const fetchGenres = async () => {
    try {
      const response = await booksAPI.getGenres();
      setGenres(response.data.genres);
    } catch (error) {
      console.error('Failed to fetch genres:', error);
    }
  };

  const handleBorrow = async (bookId) => {
    try {
      await borrowAPI.borrow(bookId);
      toast.success('Book borrowed successfully!');
      fetchBooks();
      fetchMyBooks();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to borrow book';
      toast.error(message);
    }
  };

  const handleReturn = async (bookId) => {
    try {
      await borrowAPI.return(bookId);
      toast.success('Book returned successfully!');
      fetchBooks();
      fetchMyBooks();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to return book';
      toast.error(message);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchBooks();
  };

  const isBookBorrowed = (bookId) => {
    return myBooks.activeBorrows.some(borrow => 
      borrow.book._id === bookId && !borrow.returned
    );
  };

  const isBookOverdue = (bookId) => {
    return overdueBooks.some(book => book.book._id === bookId);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-screen" />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user.name}!</h1>
          <p className="text-gray-600 mt-2">Manage your borrowed books and discover new ones</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Borrows</p>
                <p className="text-2xl font-bold text-gray-900">{myBooks.totalActive}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Books Returned</p>
                <p className="text-2xl font-bold text-gray-900">{myBooks.totalReturned}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="bg-red-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Overdue Books</p>
                <p className="text-2xl font-bold text-gray-900">{overdueBooks.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* My Books Section */}
        {myBooks.activeBorrows.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">My Borrowed Books</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myBooks.activeBorrows.map((borrow) => (
                <div key={borrow._id} className="card">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {borrow.book.title}
                  </h3>
                  <p className="text-gray-600 mb-2">by {borrow.book.author}</p>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Borrowed:</span> {formatDate(borrow.borrowedDate)}
                    </p>
                    <p className={`text-sm ${isBookOverdue(borrow.book._id) ? 'text-red-600' : 'text-gray-600'}`}>
                      <span className="font-medium">Due:</span> {formatDate(borrow.dueDate)}
                    </p>
                    {isBookOverdue(borrow.book._id) && (
                      <p className="text-sm text-red-600 font-medium">⚠️ Overdue</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleReturn(borrow.book._id)}
                    className="btn-primary w-full mt-4"
                  >
                    Return Book
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Browse Books</h2>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search books..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:w-48">
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="input-field"
              >
                <option value="">All Genres</option>
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.map((book) => (
            <div key={book._id} className="card">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {book.title}
                </h3>
                <p className="text-gray-600 mb-2">by {book.author}</p>
                <p className="text-sm text-gray-500 mb-2">{book.genre}</p>
                <p className="text-sm text-gray-500">ISBN: {book.isbn}</p>
              </div>
              
              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Available:</span>
                  <span className="font-medium">{book.copiesAvailable}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Total:</span>
                  <span className="font-medium">{book.totalCopies}</span>
                </div>
              </div>

              <button
                onClick={() => handleBorrow(book._id)}
                disabled={book.copiesAvailable === 0 || isBookBorrowed(book._id)}
                className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                  book.copiesAvailable === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : isBookBorrowed(book._id)
                    ? 'bg-yellow-100 text-yellow-800 cursor-not-allowed'
                    : 'btn-primary'
                }`}
              >
                {book.copiesAvailable === 0
                  ? 'Not Available'
                  : isBookBorrowed(book._id)
                  ? 'Already Borrowed'
                  : 'Borrow Book'}
              </button>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-2 border rounded-md text-sm font-medium ${
                    currentPage === page
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
