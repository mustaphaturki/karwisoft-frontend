import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
      <h1 className="text-4xl font-bold mb-4">AI-Powered Expert Matching</h1>
      <p className="text-lg mb-6">Find the best expert or product for your needs.</p>
      <Link to="/chat" className="bg-blue-500 px-6 py-2 rounded-lg hover:bg-blue-700">
        Start Chat
      </Link>
    </div>
  );
};

export default Home;
