
const MatchCard = () => {
  return (
    <div className="bg-white min-h-screen">
      {/* Centered title */}
      <div className='flex justify-center mt-5'>
        <p className="text-[20px] font-bold text-purple-800 mt-5">Your Best Match</p>
      </div>
      
      {/* Single large black rectangle */}
      <div className="flex justify-center items-center">
        <div className="bg-gray-200 h-[400px] w-[500px] rounded-xl shadow-xl flex justify-center items-center m-[25px]">
          <p className="text-white text-xl">Loading ........%</p>
        </div>
      </div>
    </div>
  );
};

export default MatchCard;