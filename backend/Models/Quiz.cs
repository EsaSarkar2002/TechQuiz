using System;
using System.Collections.Generic;

namespace TechQuiz.API.Models;

public partial class Quiz
{
    public int Id { get; set; }

    public string Title { get; set; } = null!;

    public string? Description { get; set; }

    public int CategoryId { get; set; }

    public virtual Category? Category { get; set; } = null!;

    public virtual ICollection<Question> Questions { get; set; } = new List<Question>();

    public bool IsActive { get; set; } = true;
}
