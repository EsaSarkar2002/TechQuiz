namespace TechQuiz.API.Models
{
    public class QuizSubmissionDto
    {
        public int QuizId { get; set; }
        public List<AnswerSubmissionDto> Answers { get; set; } = new List<AnswerSubmissionDto>();
    }

    public class AnswerSubmissionDto
    {
        public int QuestionId { get; set; }
        public int SelectedOptionId { get; set; }
    }
}