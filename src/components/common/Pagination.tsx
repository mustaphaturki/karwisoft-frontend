import React from "react";

interface PaginationProps {
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  setCurrentPage: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  totalItems,
  itemsPerPage,
  currentPage,
  setCurrentPage,
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) return null;

  const pagesToDisplay = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="mt-8 flex flex-wrap justify-between items-center text-sm text-gray-600">
      <div>
        Affichage de {(currentPage - 1) * itemsPerPage + 1} à {" "}
        {Math.min(currentPage * itemsPerPage, totalItems)} sur {totalItems} éléments
      </div>

      <div className="flex gap-1 mt-2 md:mt-0">
        <button
          onClick={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-3 py-1 rounded border ${
            currentPage === 1
              ? "bg-gray-100 text-gray-400"
              : "bg-white text-gray-600 hover:bg-gray-50"
          }`}
        >
          Précédent
        </button>

        {pagesToDisplay.map((pageNum) => (
          <button
            key={pageNum}
            onClick={() => setCurrentPage(pageNum)}
            className={`px-3 py-1 rounded border ${
              currentPage === pageNum
                ? "bg-blue-900 text-white"
                : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {pageNum}
          </button>
        ))}

        <button
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`px-3 py-1 rounded border ${
            currentPage === totalPages
              ? "bg-gray-100 text-gray-400"
              : "bg-white text-gray-600 hover:bg-gray-50"
          }`}
        >
          Suivant
        </button>
      </div>
    </div>
  );
};

export default Pagination;
