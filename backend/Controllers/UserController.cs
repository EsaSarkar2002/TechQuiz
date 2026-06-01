using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TechQuiz.API.Models;
using TechQuiz.API.DTOs;

namespace TechQuiz.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // All endpoints here require the user to be logged in
    public class UsersController : ControllerBase
    {
        private readonly QuizAppDbContext _context;

        public UsersController(QuizAppDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // 1. GET CURRENT USER PROFILE
        // GET: api/users/me
        // ==========================================
        [HttpGet("me")]
        public async Task<IActionResult> GetMyProfile()
        {
            // Safely extract the User ID from the JWT Token
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                           ?? User.FindFirst("id")?.Value
                           ?? User.FindFirst("UserId")?.Value;

            if (userIdClaim == null) return Unauthorized("Invalid token.");

            int userId = int.Parse(userIdClaim);

            var user = await _context.Users
                .Where(u => u.Id == userId && u.IsActive)
                .Select(u => new 
                {
                    u.Id,
                    u.Username,
                    u.Email,
                    u.RoleId
                })
                .FirstOrDefaultAsync();

            if (user == null) return NotFound("User profile not found.");

            return Ok(user);
        }

        // ==========================================
        // 2. UPDATE CURRENT USER PROFILE
        // PUT: api/users/me
        // ==========================================
        [HttpPut("me")]
        public async Task<IActionResult> UpdateMyProfile([FromBody] UserProfileUpdateDto updatedProfile)
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                           ?? User.FindFirst("id")?.Value
                           ?? User.FindFirst("UserId")?.Value;

            if (userIdClaim == null) return Unauthorized("Invalid token.");

            int userId = int.Parse(userIdClaim);

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId && u.IsActive);
            
            if (user == null) return NotFound("User not found.");

            // Check if they are trying to change to an email that is already taken by someone else!
            var emailExists = await _context.Users.AnyAsync(u => u.Email == updatedProfile.Email && u.Id != userId);
            if (emailExists) return BadRequest("This email is already in use by another account.");

            // Update the data
            user.Username = updatedProfile.Username;
            user.Email = updatedProfile.Email;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Profile updated successfully!" });
        }

        // ==========================================
        // 3. GET ALL USERS (ADMIN ONLY)
        // GET: api/users
        // ==========================================
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .Where(u => u.IsActive)
                .Select(u => new 
                {
                    u.Id,
                    u.Username,
                    u.Email,
                    Role = u.Role != null ? u.Role.Name : "User"
                })
                .ToListAsync();

            return Ok(users);
        }

        // ==========================================
        // 4. DELETE USER (ADMIN ONLY - Soft Delete)
        // DELETE: api/users/{id}
        // ==========================================
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            
            // Prevent the Admin from accidentally deleting themselves!
            var currentAdminId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
                              ?? User.FindFirst("id")?.Value;

            if (currentAdminId != null && int.Parse(currentAdminId) == id)
            {
                return BadRequest("You cannot delete your own Admin account.");
            }

            if (user == null || !user.IsActive) return NotFound("User not found.");

            // Soft Delete!
            user.IsActive = false;
            await _context.SaveChangesAsync();

            return Ok(new { message = "User deleted successfully." });
        }
    }
}