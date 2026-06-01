namespace TechQuiz.API.Models
{
    public class UserAnswer
    {
        public int Id { get; set; }
        public int AttemptId { get; set; }
        public QuizAttempt? Attempt { get; set; }
        public int QuestionId { get; set; }
        public Question? Question { get; set; }
        public int? SelectedOptionId { get; set; } // Nullable in case they skipped it!
        public Option? SelectedOption { get; set; }

        public bool IsActive { get; set; } = true; // Soft Delete ready!
    }
}