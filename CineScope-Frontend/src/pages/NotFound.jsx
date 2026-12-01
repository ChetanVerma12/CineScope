
import { Link } from "react-router-dom";

function NotFound() {
    return (
        <div>
            <h1>404</h1>

            <h2>Page Not Found</h2>

            <p>
                Sorry! The page you are looking for
                does not exist.
            </p>

            <Link to="/">
                <button>Go to Homepage</button>
            </Link>
        </div>
    );
}

export default NotFound;
