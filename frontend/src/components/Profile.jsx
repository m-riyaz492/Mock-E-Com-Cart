import React from 'react';

export default function Profile({ user }) {
  if (!user) return null;
  return (
    <div className="profile-card card">
      <h3>Your Profile</h3>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p className="muted">Profile management (edit/delete) can be added here.</p>
    </div>
  );
}
