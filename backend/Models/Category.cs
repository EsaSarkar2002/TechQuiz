using System;
using System.Collections.Generic;

namespace TechQuiz.API.Models;

public partial class Category
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public int LevelId { get; set; }

    public virtual Level? Level { get; set; } = null!;

    public virtual ICollection<Quiz> Quizzes { get; set; } = new List<Quiz>();
    
    public bool IsActive { get; set; } = true;
}
