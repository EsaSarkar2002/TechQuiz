using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechQuiz.API.Models;

namespace TechQuiz.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class LevelsController : ControllerBase
    {
        private readonly QuizAppDbContext _context;

        public LevelsController(QuizAppDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // 1. GET ALL ACTIVE LEVELS
        // ==========================================
        [HttpGet]
        public async Task<IActionResult> GetLevels()
        {
            // Reaches into the database, grabs ACTIVE Levels, and converts to a List
            var levels = await _context.Levels
                .Where(l => l.IsActive) // <-- Soft Delete Filter
                .ToListAsync();

            return Ok(levels);
        }


        // ==========================================
        // 1.5 GET AVAILABLE LEVELS (For User Dashboard)
        // ==========================================
        [HttpGet("available")]
        public async Task<IActionResult> GetAvailableLevels()
        {
            // Only grab active levels where AT LEAST ONE active category exists inside it!
            var levels = await _context.Levels
                .Where(l => l.IsActive && _context.Categories.Any(c => c.LevelId == l.Id && c.IsActive))
                .ToListAsync();

            return Ok(levels);
        }

        // ==========================================
        // 2. CREATE A NEW LEVEL
        // ==========================================
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateLevel([FromBody] Level newLevel)
        {
            _context.Levels.Add(newLevel);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetLevels), new { id = newLevel.Id }, newLevel);
        }

        // ==========================================
        // 3. DELETE A LEVEL (Soft Delete)
        // ==========================================
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteLevel(int id)
        {
            var level = await _context.Levels.FindAsync(id);

            if (level == null || !level.IsActive)
            {
                return NotFound($"Level with ID {id} not found.");
            }

            // SOFT DELETE: We don't remove it from the DB, we just hide it!
            level.IsActive = false;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Level deleted successfully." });
        }

        // ==========================================
        // 4. UPDATE A LEVEL (e.g., Renaming)
        // ==========================================
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateLevel(int id, [FromBody] Level updatedLevel)
        {
            if (id != updatedLevel.Id)
            {
                return BadRequest("Level ID mismatch.");
            }

            var level = await _context.Levels.FindAsync(id);

            if (level == null || !level.IsActive)
            {
                return NotFound($"Level with ID {id} not found.");
            }

            // Update the properties
            level.Name = updatedLevel.Name;

            await _context.SaveChangesAsync();

            return Ok(level);
        }

        // ==========================================
        // 5. GET CATEGORIES BY LEVEL
        // ==========================================
        [HttpGet("{levelId}/categories")]
        public async Task<IActionResult> GetCategoriesByLevel(int levelId)
        {
            // Query the Categories table and filter by LevelId AND ensure they are active
            var categories = await _context.Categories
                .Where(c => c.LevelId == levelId && c.IsActive) // <-- Soft Delete Filter
                .ToListAsync();

            if (!categories.Any())
            {
                return NotFound($"No active categories found for Level ID {levelId}.");
            }

            return Ok(categories);
        }
    }
}