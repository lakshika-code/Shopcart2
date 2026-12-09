
import React, { useEffect, useState } from "react";
import API from "../service/API";
import { useNavigate } from "react-router-dom";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get("/admin/users", { withCredentials: true })
      .then((res) => {
        setUsers(res.data.users || []);
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6 sm:p-10">
      <button
        onClick={() => navigate("/admin/dashboard")}
        className="mb-6 rounded-lg bg-gray-800 px-4 py-2 text-white hover:bg-gray-700"
      >
        ← Back to Dashboard
      </button>

      <h1 className="mb-2 text-3xl font-bold text-gray-800">
        Admin Users
      </h1>

      <p className="mb-6 text-gray-600">
        All registered ShopCart users
      </p>

      {loading ? (
        <p className="text-blue-600">Loading users...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-md">
          <table className="w-full text-left">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user._id}
                  className="border-b hover:bg-blue-50"
                >
                  <td className="p-4">{user.name}</td>
                  <td className="p-4">{user.email}</td>
                  <td className="p-4">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-700">
                      {user.role || "user"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {users.length === 0 && (
            <p className="p-6 text-center text-gray-500">
              No users found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
