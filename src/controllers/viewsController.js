exports.getHomePage = async (req, res) => {
 try {
    res.render("pages/index", {
        title: "Home page",
        activePage: "home"
    })

 }catch(err) {
    res.status(500).json({
        message: err.message 
    })
 }
}

exports.getLogin = async (req, res) => {
    try {
       res.render("pages/login", {
           title: "Home page"
       })
   
    }catch(err) {
       res.status(500).json({
           message: err.message 
       })
    }
   }


   exports.getSignup = async (req, res) => {
    try {
       res.render("pages/signup", {
           title: "Home page"
       })
   
    }catch(err) {
       res.status(500).json({
           message: err.message 
       })
    }
   }


   exports.getAbout = async (req, res) => {
    try {
       res.render("pages/about", {
           title: "Home page",
        activePage: "about"
       })
   
    }catch(err) {
       res.status(500).json({
           message: err.message 
       })
    }
   }


   exports.getProjects = async (req, res) => {
    try {
       res.render("pages/projects", {
           title: "Home page",
        activePage: "projects"
       })
   
    }catch(err) {
       res.status(500).json({
           message: err.message 
       })
    }
   }


   exports.getBlog = async (req, res) => {
    try {
       res.render("pages/blog", {
           title: "Home page",
        activePage: "blog"
       })
   
    }catch(err) {
       res.status(500).json({
           message: err.message 
       })
    }
   }

   exports.getBlogModal = async (req, res) => {
    try {
      res.render("pages/blog-modal", {
        title: "Blog Details"
      });
    } catch(err) {
      res.status(500).json({
        message: err.message 
      });
    }
  }


   exports.getContacts = async (req, res) => {
    try {
       res.render("pages/contact", {
           title: "Home page",
           activePage: "contact"
       })
   
    }catch(err) {
       res.status(500).json({
           message: err.message 
       })
    }
   }

   exports.getAdmin = async (req, res) => {
    try {
       res.render("pages/admin", {
           title: "Home page"
       })
   
    }catch(err) {
       res.status(500).json({
           message: err.message 
       })
    }
   }

