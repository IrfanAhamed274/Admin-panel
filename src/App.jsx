// src/App.jsx (Updated with form UI fixes)

import { useState, useEffect } from "react";
import { db, auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { ref, onValue, push, update, remove } from "firebase/database";
import Banners from "./banners";
import Login from "./Login";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const node = "products";
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    id: "",
    title: "",
    price: "",
    description: "",
    image: "",
    status: "active",
    stockout: false,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setData([]);
      return;
    }
    const dataRef = ref(db, node);
    const unsubscribe = onValue(dataRef, (snapshot) => {
      if (snapshot.exists()) {
        const arr = Object.entries(snapshot.val()).map(([id, value]) => ({ id, ...value }));
        setData(arr);
      } else {
        setData([]);
      }
    });
    return () => unsubscribe();
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };
  const handleCreate = () => {
    if (!form.title || !form.price) {
      alert("Fill all required fields!");
      return;
    }
    push(ref(db, node), {
      title: form.title,
      price: form.price,
      description: form.description || "",
      image: form.image || "",
      status: form.status,
      stockout: form.stockout,
    });
    handleCloseModal();
  };
  const handleUpdate = () => {
    if (!form.id) return;
    update(ref(db, `${node}/${form.id}`), {
      title: form.title,
      price: form.price,
      description: form.description,
      image: form.image,
      status: form.status,
      stockout: form.stockout,
    });
    handleCloseModal();
  };
  const handleEditSelect = (item) => {
    setForm({ ...item });
    setShowModal(true);
  };
  const handleDelete = (id) => {
    if (!id) return;
    if (window.confirm("Are you sure?")) {
      remove(ref(db, `${node}/${id}`));
      if (form.id === id) handleCloseModal();
    }
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setForm({ id: "", title: "", price: "", description: "", image: "", status: "active", stockout: false });
  };
  const handleLogout = () => {
  if (window.confirm("Are you sure you want to log out?")) {
    signOut(auth).catch((error) => console.error("Logout Error:", error));
  }
  
};

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><h1 className="text-xl font-medium">Loading...</h1></div>;
  }
  if (!user) {
    return <Login />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">✨ Product Admin Panel</h1>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600 hidden sm:inline">Welcome, {user.email}</span>
          <button onClick={handleLogout} className="px-4 py-2 text-sm rounded-lg text-white font-medium bg-red-600 hover:bg-red-700 transition-colors">Logout</button>
        </div>
      </div>
      <div className="flex justify-end mb-4">
        <button onClick={() => { setShowModal(true); setForm({ id: "", title: "", price: "", description: "", image: "", status: "active", stockout: false }); }} className="px-6 py-2 rounded-lg text-white font-medium bg-indigo-600 hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">➕ Create New Product</button>
      </div>
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <h2 className="text-2xl font-semibold p-6 border-b text-gray-800">Product List</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Price</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Stock</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.length === 0 && (<tr><td colSpan={6} className="text-center py-6 text-gray-400 italic">No products found.</td></tr>)}
              {data.map((item, index) => (
                <tr key={item.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.id.substring(0, 8)}...</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800">{item.title}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">₹{item.price}</td>
                  <td className="px-4 py-4 whitespace-nowrap"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{item.status}</span></td>
                  <td className="px-4 py-4 whitespace-nowrap"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.stockout ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{item.stockout ? 'Out' : 'In'}</span></td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm space-x-2">
                    <button onClick={() => handleEditSelect(item)} className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">✏️ Edit</button>
                    <button onClick={() => handleDelete(item.id)} className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700">🗑️ Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center z-50">
          <div className="relative bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200 w-full max-w-lg mx-4">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">{form.id ? "✍️ Update Product" : "📦 Create New Product"}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input type="text" name="title" value={form.title} onChange={handleChange} placeholder="Product Title" className="w-full px-4 py-2 bg-gray-50 text-gray-900 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
              <input type="number" name="price" value={form.price} onChange={handleChange} placeholder="Product Price" className="w-full px-4 py-2 bg-gray-50 text-gray-900 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Product Description" className="w-full sm:col-span-2 px-4 py-2 bg-gray-50 text-gray-900 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
              <input type="text" name="image" value={form.image} onChange={handleChange} placeholder="Product Image URL" className="w-full sm:col-span-2 px-4 py-2 bg-gray-50 text-gray-900 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Status:</label>
                <select name="status" value={form.status} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 text-gray-900 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Stock Out:</label>
                <input type="checkbox" name="stockout" checked={form.stockout} onChange={handleChange} className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
              </div>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button onClick={form.id ? handleUpdate : handleCreate} className="w-full sm:w-auto px-6 py-2 rounded-lg text-white font-medium bg-green-600 hover:bg-green-700"> {form.id ? "🔄 Update" : "➕ Create"}</button>
              <button onClick={handleCloseModal} className="px-6 py-2 font-medium tracking-wide text-gray-700 bg-transparent border border-gray-300 rounded-md hover:bg-gray-100 focus:outline-none">❌ Cancel</button>
            </div>
          </div>
        </div>
      )}
      <Banners />
    </div>
  );
}
export default App;