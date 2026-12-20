
function Register() {
  return (
    <div className="auth-container">
      <h1>Create Account</h1>
      <p>Join Smart Study Planner</p>

      <form>
        <input
          type="text"
          placeholder="Enter your name"
          required
        />

        <input
          type="email"
          placeholder="Enter your email"
          required
        />

        <input
          type="password"
          placeholder="Create password"
          required
        />

        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default Register;
