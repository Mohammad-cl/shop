import React, { useMemo } from 'react';
import { Grid, List, SlidersHorizontal, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Slider } from '../ui/slider';
import { Card, CardContent } from '../ui/card';
import { Label } from '../ui/label';
import ProductCard from '../Shop/ProductCard';
import { useApp } from '../../Contexts/AppContext';

const Shop = () => {
  const { state, dispatch } = useApp();

  const categories = ['all', ...Array.from(new Set(state.products.map(p => p.category)))];

  const { filteredProducts, paginatedProducts, totalPages } = useMemo(() => {
    // Filter products
    let filtered = state.products.filter(product => {
      // Search filter
      if (state.searchQuery && !product.name.toLowerCase().includes(state.searchQuery.toLowerCase())) {
        return false;
      }

      // Category filter
      if (state.selectedCategory !== 'all' && product.category !== state.selectedCategory) {
        return false;
      }

      // Price range filter
      if (product.price < state.priceRange[0] || product.price > state.priceRange[1]) {
        return false;
      }

      return true;
    });

    // Sort products
    filtered.sort((a, b) => {
      switch (state.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        default:
          return 0;
      }
    });

    // Calculate pagination
    const totalPages = Math.ceil(filtered.length / state.itemsPerPage);
    const startIndex = (state.currentPage - 1) * state.itemsPerPage;
    const endIndex = startIndex + state.itemsPerPage;
    const paginatedProducts = filtered.slice(startIndex, endIndex);

    return {
      filteredProducts: filtered,
      paginatedProducts,
      totalPages
    };
  }, [state.products, state.searchQuery, state.selectedCategory, state.priceRange, state.sortBy, state.currentPage, state.itemsPerPage]);

  if (state.loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-900/20 dark:to-purple-900/20 flex items-center justify-center">
        <div className="text-center p-8 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 dark:border-slate-700/20">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-xl opacity-20 animate-pulse"></div>
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600 dark:text-blue-400 relative z-10" />
          </div>
          <p className="text-slate-600 dark:text-slate-300 font-medium">Loading amazing products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="relative inline-block">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 relative z-10">
              Shop
            </h1>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 blur-3xl opacity-20 animate-pulse"></div>
          </div>
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Discover our curated collection of premium products, crafted with excellence and designed to inspire
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-80 space-y-6">
            <Card className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-8">
                <h3 className="font-bold text-slate-900 dark:text-white mb-6 flex items-center text-lg">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg mr-3">
                    <SlidersHorizontal className="h-5 w-5 text-white" />
                  </div>
                  Filters
                </h3>

                {/* Category Filter */}
                <div className="space-y-3 mb-8">
                  <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Category</Label>
                  <Select
                    value={state.selectedCategory}
                    onValueChange={(value) => dispatch({ type: 'SET_CATEGORY', payload: value })}
                  >
                    <SelectTrigger className="bg-white/50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-700 transition-colors duration-200 rounded-xl h-12">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border-slate-200 dark:border-slate-700 rounded-xl">
                      {categories.map(category => (
                        <SelectItem 
                          key={category} 
                          value={category}
                          className="hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg mx-1 my-0.5"
                        >
                          {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Range */}
                <div className="space-y-4 mb-8">
                  <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Price Range</Label>
                  <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    <Slider
                      value={state.priceRange}
                      onValueChange={(value) => dispatch({ type: 'SET_PRICE_RANGE', payload: value })}
                      max={500}
                      step={10}
                      className="w-full [&_[role=slider]]:bg-gradient-to-r [&_[role=slider]]:from-blue-500 [&_[role=slider]]:to-purple-600 [&_[role=slider]]:border-0 [&_[role=slider]]:shadow-lg [&_[role=slider]]:h-5 [&_[role=slider]]:w-5"
                    />
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                      ${state.priceRange[0]}
                    </span>
                    <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full">
                      ${state.priceRange[1]}
                    </span>
                  </div>
                </div>

                {/* Clear Filters */}
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    dispatch({ type: 'SET_CATEGORY', payload: 'all' });
                    dispatch({ type: 'SET_PRICE_RANGE', payload: [0, 500] });
                    dispatch({ type: 'SET_SEARCH', payload: '' });
                    dispatch({ type: 'SET_PAGE', payload: 1 });
                  }}
                  className="w-full bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 border-0 hover:from-slate-200 hover:to-slate-300 dark:hover:from-slate-600 dark:hover:to-slate-500 text-slate-700 dark:text-slate-300 font-semibold py-3 rounded-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
                >
                  Clear All Filters
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-2xl p-6 mb-8 shadow-xl border-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-lg font-semibold text-slate-700 dark:text-slate-300">
                      {filteredProducts.length} products found
                    </span>
                  </div>
                  {totalPages > 1 && (
                    <span className="text-sm text-slate-500 dark:text-slate-400 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full">
                      Page {state.currentPage} of {totalPages}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  {/* Sort */}
                  <Select
                    value={state.sortBy}
                    onValueChange={(value) => dispatch({ type: 'SET_SORT', payload: value })}
                  >
                    <SelectTrigger className="w-56 bg-white/50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-700 transition-colors duration-200 rounded-xl h-12">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border-slate-200 dark:border-slate-700 rounded-xl">
                      <SelectItem value="name" className="hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg mx-1 my-0.5">Sort by Name</SelectItem>
                      <SelectItem value="price-low" className="hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg mx-1 my-0.5">Price: Low to High</SelectItem>
                      <SelectItem value="price-high" className="hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg mx-1 my-0.5">Price: High to Low</SelectItem>
                      <SelectItem value="rating" className="hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg mx-1 my-0.5">Highest Rated</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* View Toggle */}
                  <div className="flex items-center bg-slate-100 dark:bg-slate-700 rounded-xl p-1">
                    <Button
                      variant={state.currentView === 'grid' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => dispatch({ type: 'SET_VIEW', payload: 'grid' })}
                      className={`rounded-lg transition-all duration-200 ${
                        state.currentView === 'grid' 
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' 
                          : 'hover:bg-white dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Grid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={state.currentView === 'list' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => dispatch({ type: 'SET_VIEW', payload: 'list' })}
                      className={`rounded-lg transition-all duration-200 ${
                        state.currentView === 'list' 
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' 
                          : 'hover:bg-white dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Products Grid/List */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16">
                <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-2xl p-12 shadow-xl border-0 max-w-md mx-auto">
                  <div className="w-20 h-20 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"></div>
                  </div>
                  <p className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-6">
                    No products found
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      dispatch({ type: 'SET_CATEGORY', payload: 'all' });
                      dispatch({ type: 'SET_PRICE_RANGE', payload: [0, 500] });
                      dispatch({ type: 'SET_SEARCH', payload: '' });
                      dispatch({ type: 'SET_PAGE', payload: 1 });
                    }}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 hover:from-blue-600 hover:to-purple-700 px-8 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg"
                  >
                    Clear all filters
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className={
                  state.currentView === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8'
                    : 'space-y-6'
                }>
                  {paginatedProducts.map((product, index) => (
                    <div 
                      key={product.id}
                      className="animate-fade-in-up"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <ProductCard
                        product={product}
                        view={state.currentView}
                      />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 mt-12">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => dispatch({ type: 'SET_PAGE', payload: state.currentPage - 1 })}
                      disabled={state.currentPage === 1}
                      className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-6 py-3 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                    >
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      Previous
                    </Button>

                    <div className="flex items-center gap-2">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (state.currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (state.currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = state.currentPage - 2 + i;
                        }

                        return (
                          <Button
                            key={pageNum}
                            variant={pageNum === state.currentPage ? "default" : "outline"}
                            size="lg"
                            onClick={() => dispatch({ type: 'SET_PAGE', payload: pageNum })}
                            className={`w-12 h-12 rounded-xl transition-all duration-300 hover:scale-110 ${
                              pageNum === state.currentPage
                                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl'
                                : 'bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 hover:shadow-lg'
                            }`}
                          >
                            {pageNum}
                          </Button>
                        );
                      })}
                    </div>

                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => dispatch({ type: 'SET_PAGE', payload: state.currentPage + 1 })}
                      disabled={state.currentPage === totalPages}
                      className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-6 py-3 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
};

export default Shop;