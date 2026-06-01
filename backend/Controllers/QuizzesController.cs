using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechQuiz.API.Models;
using TechQuiz.API.DTOs;

namespace TechQuiz.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class QuizzesController : ControllerBase
    {
        private readonly QuizAppDbContext _context;

        public QuizzesController(QuizAppDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // 1. GET ALL QUIZZES
        // ==========================================
        [HttpGet]
        public async Task<IActionResult> GetQuizzes()
        {
            var quizzes = await _context.Quizzes
                .Include(q => q.Category)
                .Where(q => q.IsActive)
                .Select(q => new
                {
                    Id = q.Id,
                    Title = q.Title,
                    Description = q.Description,
                    CategoryId = q.CategoryId,
                    CategoryName = q.Category.Name,
                    LevelName = q.Category.Level.Name
                })
                .ToListAsync();

            return Ok(quizzes);
        }

        // ==========================================
        // 2. CREATE A QUIZ
        // ==========================================
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateQuiz([FromBody] Quiz newQuiz)
        {
            var categoryExists = await _context.Categories.AnyAsync(c => c.Id == newQuiz.CategoryId);
            if (!categoryExists)
            {
                return BadRequest($"A Category with ID {newQuiz.CategoryId} does not exist.");
            }

            _context.Quizzes.Add(newQuiz);
            await _context.SaveChangesAsync();

            return Ok(newQuiz);
        }

        // ==========================================
        // 3. DELETE A QUIZ
        // ==========================================
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteQuiz(int id)
        {
            var quiz = await _context.Quizzes.FindAsync(id);
            if (quiz == null)
            {
                return NotFound($"Quiz with ID {id} not found.");
            }

            // Soft delete
            quiz.IsActive = false;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz deleted successfully." });
        }

        // ==========================================
        // 4. GET QUESTIONS FOR A QUIZ
        // ==========================================
        [HttpGet("{quizId}/questions")]
        public async Task<IActionResult> GetQuestionsByQuiz(int quizId)
        {
            var questions = await _context.Questions
                .Where(q => q.QuizId == quizId && q.IsActive)
                .Select(q => new
                {
                    q.Id,
                    q.Text,
                    q.IsMultipleAnswer,
                    q.QuizId,
                    Options = _context.Options.Where(o => o.QuestionId == q.Id && o.IsActive).ToList()
                })
                .ToListAsync();

            if (!questions.Any())
            {
                return NotFound($"No questions found for Quiz ID {quizId}.");
            }

            return Ok(questions);
        }

        // ==========================================
        // 5. SUBMIT & GRADE QUIZ (FIXED: NOW SAVES TO DB!)
        // ==========================================
        [HttpPost("{quizId}/submit")]
        [Authorize]
        public async Task<IActionResult> SubmitQuiz(int quizId, [FromBody] QuizSubmissionDto submission)
        {
            // 1. Identify the Logged-in User
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                           ?? User.FindFirst("id")?.Value
                           ?? User.FindFirst("UserId")?.Value;

            if (userIdClaim == null)
            {
                return BadRequest("Token was received, but we couldn't find the User ID inside it!");
            }

            int userId = int.Parse(userIdClaim);

            // 2. Fetch Questions
            var questions = await _context.Questions
                .Include(q => q.Options)
                .Where(q => q.QuizId == quizId && q.IsActive)
                .ToListAsync();

            int score = 0;
            var reviewList = new List<object>();

            // 3. Prepare the History Record for the Database
            var attemptRecord = new QuizAttempt
            {
                UserId = userId,
                QuizId = quizId,
                TotalQuestions = questions.Count,
                CompletedAt = DateTime.Now,
                UserAnswers = new List<UserAnswer>()
            };

            // 4. Grade the quiz
            foreach (var q in questions)
            {
                var userAnswer = submission.Answers.FirstOrDefault(a => a.QuestionId == q.Id);
                var correctOption = q.Options.FirstOrDefault(o => o.IsCorrect);
                var selectedOption = q.Options.FirstOrDefault(o => o.Id == userAnswer?.SelectedOptionId);

                bool isCorrect = (correctOption != null && selectedOption != null && correctOption.Id == selectedOption.Id);

                if (isCorrect) score++;

                // Attach answer to the Database Record
                attemptRecord.UserAnswers.Add(new UserAnswer
                {
                    QuestionId = q.Id,
                    SelectedOptionId = selectedOption?.Id
                });

                // Attach details for the React UI
                reviewList.Add(new
                {
                    questionText = q.Text,
                    isCorrect = isCorrect,
                    userAnswer = selectedOption != null ? selectedOption.Text : "Skipped",
                    correctAnswer = correctOption != null ? correctOption.Text : "N/A"
                });
            }

            // 5. SAVE TO THE DATABASE
            attemptRecord.Score = score;
            _context.QuizAttempts.Add(attemptRecord);
            await _context.SaveChangesAsync();

            // 6. Return the UI package
            double percentage = questions.Count > 0 ? Math.Round(((double)score / questions.Count) * 100, 1) : 0;

            return Ok(new
            {
                score = score,
                totalQuestions = questions.Count,
                percentage = percentage,
                review = reviewList
            });
        }

        // ==========================================
        // 6. GET USER HISTORY (UPGRADED DETAILS)
        // ==========================================
        [HttpGet("my-history")]
        [Authorize]
        public async Task<IActionResult> GetMyHistory()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                           ?? User.FindFirst("id")?.Value
                           ?? User.FindFirst("UserId")?.Value;

            if (userIdClaim == null) return Unauthorized("You must be logged in to view history.");

            int userId = int.Parse(userIdClaim);

            // Fetch history with massive detail using .Select()
            var history = await _context.QuizAttempts
                .Where(a => a.UserId == userId && a.IsActive)
                .OrderByDescending(a => a.CompletedAt)
                .Select(a => new
                {
                    Id = a.Id,
                    QuizTitle = a.Quiz.Title,
                    CategoryName = a.Quiz.Category.Name,   // <-- New!
                    LevelName = a.Quiz.Category.Level.Name, // <-- New!
                    Score = a.Score,
                    TotalQuestions = a.TotalQuestions,
                    Percentage = a.TotalQuestions > 0 ? Math.Round(((double)a.Score / a.TotalQuestions) * 100, 1) : 0,
                    CompletedAt = a.CompletedAt,
                    
                    // <-- NEW: Get the exact question-by-question review for this specific past attempt!
                    Review = a.UserAnswers.Select(ua => new 
                    {
                        questionText = ua.Question.Text,
                        isCorrect = ua.SelectedOption != null && ua.SelectedOption.IsCorrect,
                        userAnswer = ua.SelectedOption != null ? ua.SelectedOption.Text : "Skipped",
                        correctAnswer = ua.Question.Options.FirstOrDefault(o => o.IsCorrect) != null 
                                        ? ua.Question.Options.FirstOrDefault(o => o.IsCorrect).Text 
                                        : "N/A"
                    }).ToList()
                })
                .ToListAsync();

            return Ok(history);
        }

        // GET: api/quizzes/category/{categoryId}
        // Fetches all active quizzes for a category AND attaches the user's personal attempt history to each one!
        [HttpGet("category/{categoryId}")]
        [Authorize]
        public async Task<IActionResult> GetQuizzesByCategoryWithHistory(int categoryId)
        {
            // 1. Find out who is asking
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                           ?? User.FindFirst("id")?.Value
                           ?? User.FindFirst("UserId")?.Value;

            if (userIdClaim == null) return Unauthorized("User not identified.");
            int userId = int.Parse(userIdClaim);

            // 2. Fetch the quizzes and magically calculate their best score on the fly!
            var quizzes = await _context.Quizzes
                .Where(q => q.CategoryId == categoryId && q.IsActive)
                .Select(q => new
                {
                    id = q.Id,
                    title = q.Title,
                    description = q.Description,
                    totalQuestions = _context.Questions.Count(qst => qst.QuizId == q.Id && qst.IsActive),

                    // Database Magic: Count how many times this specific user took this specific quiz
                    attemptsCount = _context.QuizAttempts
                        .Count(a => a.QuizId == q.Id && a.UserId == userId && a.IsActive),

                    // Database Magic: Find their absolute best score for this quiz
                    bestScore = _context.QuizAttempts
                        .Where(a => a.QuizId == q.Id && a.UserId == userId && a.IsActive)
                        .Max(a => (int?)a.Score) ?? 0 // If they haven't taken it, return 0
                })
                .ToListAsync();

            return Ok(quizzes);
        }
    }
}