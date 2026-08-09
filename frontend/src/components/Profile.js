import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { user, updateUser, updateProfile } = useAuth();

  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: user.name,
    city: user.city,
    mobile_number: user.mobile_number || "",
    address: user.address || ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      const updated = await updateProfile(form);

updateUser(updated);

      setEditing(false);

      alert("Profile updated successfully");
    } catch (err) {
      alert("Unable to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-10 px-6">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">

        <div className="h-48 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 relative">

          <div className="absolute -bottom-16 left-10">

            <div className="w-32 h-32 rounded-full bg-white p-2 shadow-xl">

              <div className="w-full h-full rounded-full bg-indigo-600 flex items-center justify-center text-white text-5xl font-bold">

                {form.name.charAt(0).toUpperCase()}

              </div>

            </div>

          </div>

        </div>

        <div className="pt-20 px-10 pb-10">

          <div className="flex justify-between items-center">

            <div>

              <h2 className="text-3xl font-bold">

                {form.name}

              </h2>

              <p className="text-gray-500">

                {user.email}

              </p>

            </div>

            {!editing ? (

              <button
                onClick={() => setEditing(true)}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700"
              >
                Edit Profile
              </button>

            ) : (

              <div className="space-x-3">

                <button
                  onClick={() => {
                    setEditing(false);

                    setForm({
                      name: user.name,
                      city: user.city,
                      mobile_number: user.mobile_number || "",
                      address: user.address || ""
                    });
                  }}
                  className="px-6 py-3 rounded-xl bg-gray-200"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700"
                >
                  {loading ? "Saving..." : "Save"}
                </button>

              </div>

            )}

          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-10">

            <div>

              <label className="font-semibold">

                Full Name

              </label>

              <input
                name="name"
                disabled={!editing}
                value={form.name}
                onChange={handleChange}
                className="mt-2 w-full p-3 border rounded-xl"
              />

            </div>

            <div>

              <label className="font-semibold">

                Email

              </label>

              <input
                disabled
                value={user.email}
                className="mt-2 w-full p-3 border rounded-xl bg-gray-100"
              />

            </div>

            <div>

              <label className="font-semibold">

                City

              </label>

              <input
                name="city"
                disabled={!editing}
                value={form.city}
                onChange={handleChange}
                className="mt-2 w-full p-3 border rounded-xl"
              />

            </div>

            <div>

              <label className="font-semibold">

                Mobile Number

              </label>

              <input
                name="mobile_number"
                disabled={!editing}
                value={form.mobile_number}
                onChange={handleChange}
                className="mt-2 w-full p-3 border rounded-xl"
              />

            </div>

            <div className="md:col-span-2">

              <label className="font-semibold">

                Address

              </label>

              <textarea
                rows={4}
                name="address"
                disabled={!editing}
                value={form.address}
                onChange={handleChange}
                className="mt-2 w-full p-3 border rounded-xl"
              />

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Profile;
