//Task A
function fetchUserProfile(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = {
        id: userId,
        name: "Alexia Boylen", 
        email: "alexia@something.com",
        username: "alexiab"
      };
      resolve(user);
    }, 1000);
  });
}


fetchUserProfile(1).then((user) => console.log("User profile:", user));
//Task B
function fetchUserPosts(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const posts = [
        {
          postId: 1,
          userId: userId,
          title: "First post",
          content: "This is the first demo post for the user."
        },
        {
          postId: 2,
          userId: userId,
          title: "Second post",
          content: "Here is another example post."
        },
        {
          postId: 3,
          userId: userId,
          title: "Third post",
          content: "Another post to complete the list."
        }
      ];

      resolve(posts);
    }, 1500);
  });
}
//Task C made error here for F
function fetchPostComments(postId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {

      if (Math.random() < 0.3) {
        reject(new Error("Failed to fetch comments"));
        return;
      }

      const comments = [
        { commentId: 1, postId: postId, username: "commenter1", comment: "Nice post!" },
        { commentId: 2, postId: postId, username: "commenter2", comment: "Very helpful!" },
        { commentId: 3, postId: postId, username: "commenter3", comment: "Thanks for sharing!" }
      ];

      resolve(comments);
    }, 2000);
  });
}

//Task D
async function fetchDataSequentially(userId) {
  console.log("Starting sequential fetch...");
  const startTime = Date.now();

  try {
    const userProfile = await fetchUserProfile(userId);
    console.log("User profile retrieved");

    const userPosts = await fetchUserPosts(userId);
    console.log("Posts retrieved");

    const postsWithComments = [];

    for (const post of userPosts) {
      const comments = await fetchPostComments(post.postId);
      console.log(`Comments retrieved for post ${post.postId}`);

      postsWithComments.push({
        ...post,
        comments: comments
      });
    }

    const endTime = Date.now();
    console.log(`Sequential fetch took ${endTime - startTime}ms`);

    return {
      profile: userProfile,
      posts: postsWithComments
    };

  } catch (error) {
    console.error("Error in sequential fetch:", error.message);
  }
}
//Task E
async function fetchDataInParallel(userId) {
  console.log("Starting parallel fetch...");
  const startTime = Date.now();

  try {

    const [userProfile, userPosts] = await Promise.all([
      fetchUserProfile(userId),
      fetchUserPosts(userId)
    ]);
    console.log("User and posts retrieved simultaneously");

    const commentsPromises = userPosts.map((post) => fetchPostComments(post.postId));
    const allComments = await Promise.all(commentsPromises);

    const postsWithComments = userPosts.map((post, index) => ({
      ...post,
      comments: allComments[index]
    }));

    const endTime = Date.now();
    console.log(`Parallel fetch took ${endTime - startTime}ms`);

    return {
      profile: userProfile,
      posts: postsWithComments
    };

  } catch (error) {
    console.error("Error in parallel fetch:", error.message);
  }
}
//Task G
async function fetchDataWithErrorHandling(userId) {
  try {
    console.log("Fetching data with error handling...");

    const [userProfile, userPosts] = await Promise.all([
      fetchUserProfile(userId),
      fetchUserPosts(userId)
    ]);

    const commentsPromises = userPosts.map(async (post) => {
      try {
        const comments = await fetchPostComments(post.postId);
        return { ...post, comments };
      } catch (err) {
        console.warn(` Could not fetch comments for post ${post.postId}:`, err.message);
        return { ...post, comments: [] }; 
      }
    });

    const postsWithComments = await Promise.all(commentsPromises);

    return {
      profile: userProfile,
      posts: postsWithComments
    };

  } catch (error) {
    console.error("Error fetching data:", error.message);

    return {
      profile: null,
      posts: []
    };
  }
}
//Task H
async function getUserContent(userId) {
  console.log("=== Fetching all user content ===");

  const data = await fetchDataWithErrorHandling(userId);

  console.log("✅ Final User Data:", data);
  return data;
}
getUserContent(1);
//Task I
document.getElementById("sequentialBtn").addEventListener("click", async () => {
  const outputDiv = document.getElementById("results");
  outputDiv.innerHTML = "<p>Loading sequential fetch...</p>";

  const data = await fetchDataSequentially(1);
  displayResults(data, outputDiv);
});

document.getElementById("parallelBtn").addEventListener("click", async () => {
  const outputDiv = document.getElementById("results");
  outputDiv.innerHTML = "<p>Loading parallel fetch...</p>";

  const data = await fetchDataInParallel(1);
  displayResults(data, outputDiv);
});
//Task J
function displayResults(data, container) {

  container.innerHTML = "";

  if (!data || !data.profile) {
    container.innerHTML = "<p style='color:red;'>No data available.</p>";
    return;
  }

  const userSection = document.createElement("div");
  userSection.innerHTML = `
    <h2>User Profile</h2>
    <p><strong>Name:</strong> ${data.profile.name}</p>
    <p><strong>Email:</strong> ${data.profile.email}</p>
    <p><strong>Username:</strong> ${data.profile.username}</p>
  `;
  container.appendChild(userSection);

  const postsSection = document.createElement("div");
  postsSection.innerHTML = "<h2>User Posts</h2>";

  data.posts.forEach((post) => {
    const postDiv = document.createElement("div");
    postDiv.style.border = "1px solid #ccc";
    postDiv.style.margin = "10px 0";
    postDiv.style.padding = "10px";
    postDiv.innerHTML = `
      <h3>${post.title}</h3>
      <p>${post.content}</p>
      <h4>Comments:</h4>
    `;

    if (post.comments && post.comments.length > 0) {
      const commentsList = document.createElement("ul");
      post.comments.forEach((comment) => {
        const li = document.createElement("li");
        li.textContent = `${comment.username}: ${comment.comment}`;
        commentsList.appendChild(li);
      });
      postDiv.appendChild(commentsList);
    } else {
      postDiv.innerHTML += "<p><em>No comments available.</em></p>";
    }

    postsSection.appendChild(postDiv);
  });

  container.appendChild(postsSection);
}
