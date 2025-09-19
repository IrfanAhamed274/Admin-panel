import { useState, useEffect } from "react";
import { db } from "./firebase";
import { ref, onValue, push, update, remove } from "firebase/database";

function Banners() {
  const node = "banners";
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    id: "",
    image: "",
  });

  // Fetch banners from Firebase
  useEffect(() => {
    const dataRef = ref(db, node);
    const unsubscribe = onValue(dataRef, (snapshot) => {
      if (snapshot.exists()) {
        const arr = Object.entries(snapshot.val()).map(([id, value]) => ({
          id,
          ...value,
        }));
        setData(arr);
      } else {
        setData([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value,
    });
  };

  const handleCreate = () => {
    if (!form.image) {
      alert("Image URL is required!");
      return;
    }
    push(ref(db, node), {
      image: form.image,
    });
    handleCloseModal();
  };

  const handleUpdate = () => {
    if (!form.id) {
      alert("Select an item to update!");
      return;
    }
    update(ref(db, `${node}/${form.id}`), {
      image: form.image,
    });
    handleCloseModal();
  };

  const handleEditSelect = (item) => {
    setForm({ ...item });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (!id) return;
    if (window.confirm("Are you sure you want to delete this banner?")) {
      remove(ref(db, `${node}/${id}`));
      if (form.id === id) {
        handleCloseModal();
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setForm({
      id: "",
      image: "",
    });
  };

  return (
    <>
      <div className="flex justify-end mb-4">
        <button
          onClick={() => {
            setForm({
              id: "",
              image: "",
            });
            setShowModal(true);
          }}
          className="px-6 py-2 rounded-lg text-white font-medium bg-indigo-600 hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          ➕ Create New Banner
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <h2 className="text-2xl font-semibold p-6 border-b text-gray-800">
          Banner List
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Image
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="text-center py-6 text-gray-400 italic"
                  >
                    No banners found.
                  </td>
                </tr>
              )}
              {data.map((item, index) => (
                <tr
                  key={item.id}
                  className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.id.substring(0, 8)}...
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <img
                      src={item.image}
                      alt="banner"
                      className="w-20 h-20 object-cover rounded-md"
                    />
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm space-x-2">
                    <button
                      onClick={() => handleEditSelect(item)}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                    >
                      🗑️ Delete
                    </button>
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
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              {form.id ? "✍️ Update Banner" : "📦 Create New Banner"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-1">
              <input
                type="text"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="Banner Image URL"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-all text-gray-900"
              />
            </div>
            <div className="mt-6 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              <button
                onClick={form.id ? handleUpdate : handleCreate}
                className="w-full sm:w-auto px-6 py-2 rounded-lg text-white font-medium bg-green-600 hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                {form.id ? "🔄 Update" : "➕ Create"}
              </button>
              <button
                onClick={handleCloseModal}
                className="px-6 py-2 font-medium tracking-wide text-gray-700 bg-transparent border border-gray-300 rounded-md hover:bg-gray-100 focus:outline-none"
              >
                ❌ Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Banners;
