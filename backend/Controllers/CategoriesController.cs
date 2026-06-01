using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechQuiz.API.Models; 

namespace TechQuiz.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] 
    public class CategoriesController : ControllerBase
    {
        private readonly QuizAppDbContext _context;

        public CategoriesController(QuizAppDbContext context)
        {
            _context = context;
        }

        // 1. GET: api/categories 
        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Categories
                .Include(c => c.Level)
                .Where(c => c.IsActive) // <-- FIXED: Only fetch active categories!
                .Select(c => new 
                {
                    c.Id,
                    c.Name,
                    c.LevelId,
                    LevelName = c.Level.Name
                })
                .ToListAsync();

            return Ok(categories);
        }

        // 2. POST: api/categories
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateCategory([FromBody] Category newCategory)
        {
            var levelExists = await _context.Levels.AnyAsync(l => l.Id == newCategory.LevelId && l.IsActive);
            if (!levelExists)
            {
                return BadRequest($"An active Level with ID {newCategory.LevelId} does not exist.");
            }

            _context.Categories.Add(newCategory);
            await _context.SaveChangesAsync();

            return Ok(newCategory);
        }

        // 3. DELETE: api/categories/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")] 
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
            {
                return NotFound($"Category with ID {id} not found.");
            }

            // <-- FIXED: Soft Delete instead of hard remove!
            category.IsActive = false; 
            await _context.SaveChangesAsync();

            return Ok(new { message = "Category deleted successfully." });
        }
    }
}