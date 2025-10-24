import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { booksAPI, borrowAPI, usersAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const LibrarianDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddBook, setShowAddBook] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    genre: '',
    isbn: '',
    description: '',
    totalCopies: 1
  });

  useEffect(() => {
    fetchData();
  }, [activeTab, currentPage, searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'books':
          await fetchBooks();
          break;
        case 'borrows':
          await fetchBorrows();
          break;
        case 'users':
          await fetchUsers();
          break;
        default:
          await fetchBooks();
      }
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const fetchBooks = async () => {
    try {
      const params = {
        page: currentPage,
        limit: 10,
        search: searchTerm
      };
      const response = await booksAPI.getAll(params);
      setBooks(response.data.books);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      toast.error('Failed to fetch books');
    }
  };

  const fetchBorrows = async () => {
    try {
      const response = await borrowAPI.allBorrows({ status: 'active' });
      setBorrows(response.data.borrows);
    } catch (error) {
      toast.error('Failed to fetch borrows');
    }
  };

  const fetchUsers = async () => {
    try {
      const params = {
        page: currentPage,
        limit: 10,
        search: searchTerm
      };
      const response = await usersAPI.getAll(params);
      setUsers(response.data.users);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      toast.error('Failed to fetch users');
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      await booksAPI.create(bookForm);
      toast.success('Book added successfully!');
      setShowAddBook(false);
      setBookForm({
        title: '',
        author: '',
        genre: '',
        isbn: '',
        description: '',
        totalCopies: 1
      });
      fetchBooks();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add book';
      toast.error(message);
    }
  };

  const handleEditBook = async (e) => {
    e.preventDefault();
    try {
      await booksAPI.update(editingBook._id, bookForm);
      toast.success('Book updated successfully!');
      setEditingBook(null);
      setBookForm({
        title: '',
        author: '',
        genre: '',
        isbn: '',
        description: '',
        totalCopies: 1
      });
      fetchBooks();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update book';
      toast.error(message);
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await booksAPI.delete(bookId);
        toast.success('Book deleted successfully!');
        fetchBooks();
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to delete book';
        toast.error(message);
      }
    }
  };

  const handleForceReturn = async (borrowId) => {
    if (window.confirm('Are you sure you want to force return this book?')) {
      try {
        await borrowAPI.forceReturn(borrowId);
        toast.success('Book returned successfully!');
        fetchBorrows();
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to return book';
        toast.error(message);
      }
    }
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setBookForm({
      title: book.title,
      author: book.author,
      genre: book.genre,
      isbn: book.isbn,
      description: book.description || '',
      totalCopies: book.totalCopies
    });
  };

  const closeModals = () => {
    setShowAddBook(false);
    setEditingBook(null);
    setBookForm({
      title: '',
      author: '',
      genre: '',
      isbn: '',
      description: '',
      totalCopies: 1
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-screen" />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Librarian Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {user.name}!</p>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'books', name: 'Books', count: books.length },
                { id: 'borrows', name: 'Active Borrows', count: borrows.length },
                { id: 'users', name: 'Users', count: users.length }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setCurrentPage(1);
                    setSearchTerm('');
                  }}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.name} ({tab.count})
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Search and Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field"
            />
          </div>
          {activeTab === 'books' && (
            <button
              onClick={() => setShowAddBook(true)}
              className="btn-primary mt-4 sm:mt-0"
            >
              Add New Book
            </button>
          )}
        </div>

        {/* Content */}
        {activeTab === 'books' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
              <div key={book._id} className="card">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {book.title}
                  </h3>
                  <p className="text-gray-600 mb-2">by {book.author}</p>
                  <p className="text-sm text-gray-500 mb-2">{book.genre}</p>
                  <p className="text-sm text-gray-500">ISBN: {book.isbn}</p>
                  {book.description && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-3">
                      {book.description}
                    </p>
                  )}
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

                <div className="flex space-x-2">
                  <button
                    onClick={() => openEditModal(book)}
                    className="btn-secondary flex-1"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteBook(book._id)}
                    className="btn-danger flex-1"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'borrows' && (
          <div className="space-y-4">
            {borrows.map((borrow) => (
              <div key={borrow._id} className="card">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {borrow.book.title}
                    </h3>
                    <p className="text-gray-600">by {borrow.book.author}</p>
                    <p className="text-sm text-gray-500">ISBN: {borrow.book.isbn}</p>
                    <div className="mt-2 space-y-1">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Borrowed by:</span> {borrow.user.name} ({borrow.user.email})
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Borrowed:</span> {formatDate(borrow.borrowedDate)}
                      </p>
                      <p className={`text-sm ${isOverdue(borrow.dueDate) ? 'text-red-600' : 'text-gray-600'}`}>
                        <span className="font-medium">Due:</span> {formatDate(borrow.dueDate)}
                        {isOverdue(borrow.dueDate) && ' (Overdue)'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleForceReturn(borrow._id)}
                    className="btn-primary"
                  >
                    Force Return
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user._id} className="card">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {user.name}
                    </h3>
                    <p className="text-gray-600">{user.email}</p>
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full mt-2 ${
                      user.role === 'admin' 
                        ? 'bg-purple-100 text-purple-800'
                        : user.role === 'librarian'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {user.role}
                    </span>
                    <div className="mt-2">
                      <p className="text-sm text-gray-600">
                        Active Borrows: {user.borrowedBooks?.filter(book => !book.returned).length || 0}
                      </p>
                      <p className="text-sm text-gray-600">
                        Total Borrows: {user.borrowedBooks?.length || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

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

      {/* Add Book Modal */}
      {showAddBook && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Book</h3>
              <form onSubmit={handleAddBook}>
                <div className="space-y-4">
                  <div>
                    <label className="label">Title</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={bookForm.title}
                      onChange={(e) => setBookForm(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">Author</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={bookForm.author}
                      onChange={(e) => setBookForm(prev => ({ ...prev, author: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">Genre</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={bookForm.genre}
                      onChange={(e) => setBookForm(prev => ({ ...prev, genre: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">ISBN</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={bookForm.isbn}
                      onChange={(e) => setBookForm(prev => ({ ...prev, isbn: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <textarea
                      className="input-field"
                      rows="3"
                      value={bookForm.description}
                      onChange={(e) => setBookForm(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">Total Copies</label>
                    <input
                      type="number"
                      min="1"
                      required
                      className="input-field"
                      value={bookForm.totalCopies}
                      onChange={(e) => setBookForm(prev => ({ ...prev, totalCopies: parseInt(e.target.value) }))}
                    />
                  </div>
                </div>
                <div className="flex space-x-3 mt-6">
                  <button type="submit" className="btn-primary flex-1">
                    Add Book
                  </button>
                  <button type="button" onClick={closeModals} className="btn-secondary flex-1">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Book Modal */}
      {editingBook && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Book</h3>
              <form onSubmit={handleEditBook}>
                <div className="space-y-4">
                  <div>
                    <label className="label">Title</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={bookForm.title}
                      onChange={(e) => setBookForm(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">Author</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={bookForm.author}
                      onChange={(e) => setBookForm(prev => ({ ...prev, author: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">Genre</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={bookForm.genre}
                      onChange={(e) => setBookForm(prev => ({ ...prev, genre: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">ISBN</label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={bookForm.isbn}
                      onChange={(e) => setBookForm(prev => ({ ...prev, isbn: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <textarea
                      className="input-field"
                      rows="3"
                      value={bookForm.description}
                      onChange={(e) => setBookForm(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="label">Total Copies</label>
                    <input
                      type="number"
                      min="1"
                      required
                      className="input-field"
                      value={bookForm.totalCopies}
                      onChange={(e) => setBookForm(prev => ({ ...prev, totalCopies: parseInt(e.target.value) }))}
                    />
                  </div>
                </div>
                <div className="flex space-x-3 mt-6">
                  <button type="submit" className="btn-primary flex-1">
                    Update Book
                  </button>
                  <button type="button" onClick={closeModals} className="btn-secondary flex-1">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibrarianDashboard;
