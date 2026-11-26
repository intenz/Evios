import { Link } from "react-router-dom";

export default function ForbiddenPage() {
  return (
    <div className="centered-state">
      <p className="forbidden-code">403</p>
      <h1 className="page-title" style={{ marginTop: 8 }}>
        403 Access Denied
      </h1>
      <p className="page-subtitle" style={{ marginBottom: 20 }}>
        You do not have permission to view this page.
      </p>
      <Link to="/profile" className="btn btn-primary">
        Back to Profile
      </Link>
    </div>
  );
}
