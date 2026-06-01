using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechQuiz.API.Models;

namespace TechQuiz.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OptionsController : ControllerBase
    {
        private readonly QuizAppDbContext _context;

        public OptionsController(QuizAppDbContext context)
        {
            _context = context;
        }

        // POST: api/options
        // Adds a multiple-choice option to a specific Question
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateOption([FromBody] Option newOption)
        {
            // Validation: Ensure the Question exists before adding an option to it
            var questionExists = await _context.Questions.AnyAsync(q => q.Id == newOption.QuestionId);
            if (!questionExists)
            {
                return BadRequest($"A Question with ID {newOption.QuestionId} does not exist.");
            }

            _context.Options.Add(newOption);
            await _context.SaveChangesAsync();

            return Ok(newOption);
        }
    }
}