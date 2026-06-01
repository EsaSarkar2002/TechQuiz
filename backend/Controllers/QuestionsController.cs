using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechQuiz.API.Models;

namespace TechQuiz.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class QuestionsController : ControllerBase
    {
        private readonly QuizAppDbContext _context;

        public QuestionsController(QuizAppDbContext context)
        {
            _context = context;
        }

        // POST: api/questions
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateQuestion([FromBody] Question newQuestion)
        {
            var quizExists = await _context.Quizzes.AnyAsync(q => q.Id == newQuestion.QuizId);
            if (!quizExists)
            {
                return BadRequest($"A Quiz with ID {newQuestion.QuizId} does not exist.");
            }

            // MAGIC: Because of Entity Framework, when we save the Question, 
            // it will automatically save the nested Options at the exact same time!
            _context.Questions.Add(newQuestion);
            await _context.SaveChangesAsync();

            return Ok(newQuestion);
        }

        // DELETE: api/questions/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteQuestion(int id)
        {
            var question = await _context.Questions.FindAsync(id);
            
            // Make sure the question actually exists and isn't already deleted
            if (question == null || !question.IsActive) 
            {
                return NotFound("Question not found.");
            }

            // Grab all the options tied to this question
            var options = await _context.Options.Where(o => o.QuestionId == id).ToListAsync();

            // 1. SOFT DELETE THE QUESTION
            question.IsActive = false;

            // 2. SOFT DELETE ALL ITS OPTIONS
            foreach (var option in options)
            {
                option.IsActive = false;
            }

            // Save the updates to the database!
            await _context.SaveChangesAsync();

            return Ok(new { message = "Question deleted successfully." });
        }

        // GET: api/questions/1/options
        [HttpGet("{questionId}/options")]
        public async Task<IActionResult> GetOptionsByQuestion(int questionId)
        {
            var options = await _context.Options
                .Where(o => o.QuestionId == questionId)
                .ToListAsync();

            if (!options.Any()) return NotFound($"No options found.");
            
            return Ok(options);
        }
    }
}