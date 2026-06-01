using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using TechQuiz.API.Models;

namespace TechQuiz.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SeedController : ControllerBase
    {
        private readonly QuizAppDbContext _context;

        public SeedController(QuizAppDbContext context)
        {
            _context = context;
        }

        [HttpPost("import-real-data")]
        public async Task<IActionResult> ImportRealData()
        {
            // 1. Locate the JSON file in your project directory
            var filePath = Path.Combine(Directory.GetCurrentDirectory(), "RealTechQuizData.json");

            if (!System.IO.File.Exists(filePath))
                return NotFound("Could not find RealTechQuizData.json. Make sure it's in the root folder!");

            // 2. Read and parse the JSON file
            var jsonData = await System.IO.File.ReadAllTextAsync(filePath);
            var rootData = JsonSerializer.Deserialize<RootData>(jsonData, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            if (rootData == null || rootData.Levels == null)
                return BadRequest("Failed to parse JSON data.");

            // 3. Loop through and Insert
            foreach (var levelDto in rootData.Levels)
            {
                var level = new Level { Name = levelDto.Name };
                _context.Levels.Add(level);
                await _context.SaveChangesAsync();

                foreach (var catDto in levelDto.Categories)
                {
                    var category = new Category { Name = catDto.Name, LevelId = level.Id };
                    _context.Categories.Add(category);
                    await _context.SaveChangesAsync();

                    foreach (var quizDto in catDto.Quizzes)
                    {
                        var quiz = new Quiz { Title = quizDto.Title, Description = quizDto.Description, CategoryId = category.Id };
                        _context.Quizzes.Add(quiz);
                        await _context.SaveChangesAsync();

                        foreach (var qDto in quizDto.Questions)
                        {
                            var question = new Question { Text = qDto.Text, IsMultipleAnswer = qDto.IsMultipleAnswer, QuizId = quiz.Id };
                            _context.Questions.Add(question);
                            await _context.SaveChangesAsync();

                            foreach (var optDto in qDto.Options)
                            {
                                var option = new Option { Text = optDto.Text, IsCorrect = optDto.IsCorrect, QuestionId = question.Id };
                                _context.Options.Add(option);
                            }
                            await _context.SaveChangesAsync();
                        }
                    }
                }
            }

            return Ok("Successfully imported real technical questions into your database!");
        }
    }

    // --- Helper Classes to parse the JSON ---
    public class RootData { public List<LevelDto> Levels { get; set; } }
    public class LevelDto { public string Name { get; set; } public List<CategoryDto> Categories { get; set; } }
    public class CategoryDto { public string Name { get; set; } public List<QuizDto> Quizzes { get; set; } }
    public class QuizDto { public string Title { get; set; } public string Description { get; set; } public List<QuestionDto> Questions { get; set; } }
    public class QuestionDto { public string Text { get; set; } public bool IsMultipleAnswer { get; set; } public List<OptionDto> Options { get; set; } }
    public class OptionDto { public string Text { get; set; } public bool IsCorrect { get; set; } }
}