function Team() {
  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold text-center mb-8">Meet Our Team</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Thành viên 1 */}
        <div className="text-center">
          <img 
            src="/f2 (1).jpg" 
            alt="Lê Nguyễn Anh Khoa" 
            className="w-36 h-36 mx-auto rounded-full mb-4"
          />
          <h3 className="text-xl font-semibold"> Lê Nguyễn Anh Khoa - 23520742 </h3>
          <p className="text-gray-500"> AI Engineering(25%)</p>
        </div>

        {/* Thành viên 2 */}
        <div className="text-center">
          <img 
            src="/f2 (2).jpg" 
            alt="Cáp Kim Hải Anh" 
            className="w-36 h-36 mx-auto rounded-full mb-4"
          />
          <h3 className="text-xl font-semibold">Cáp Kim Hải Anh - 23520036 </h3>
          <p className="text-gray-500">AI Engineering(25%)</p>
        </div>

        {/* Thành viên 3 */}
        <div className="text-center">
          <img 
            src="/f2.jpg" 
            alt="Hồ Ngọc Luật" 
            className="w-36 h-36 mx-auto rounded-full mb-4"
          />
          <h3 className="text-xl font-semibold">Hồ Ngọc Luật - 23520900 </h3>
          <p className="text-gray-500">AI Engineering(25%)</p>
        </div>

        {/* Thành viên 4 */}
        <div className="text-center">
          <img 
            src="f2 (3).jpg" 
            alt="Trần Lê Minh Nhật" 
            className="w-36 h-36 mx-auto rounded-full mb-4"
          />
          <h3 className="text-xl font-semibold">Trần Lê Minh Nhật - 23521098 </h3>
          <p className="text-gray-500">Web Desiger(25%)</p>
        </div>
      </div>
    </div>
  );
}

export default Team;
