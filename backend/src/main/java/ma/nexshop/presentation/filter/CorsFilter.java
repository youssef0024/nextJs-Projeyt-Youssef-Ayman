package ma.nexshop.presentation.filter;

import jakarta.servlet.*;
import jakarta.servlet.annotation.WebFilter;
import jakarta.servlet.http.*;
import java.io.IOException;

@WebFilter("/*")
public class CorsFilter implements Filter {
    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        HttpServletResponse resp = (HttpServletResponse) res;
        HttpServletRequest  hreq = (HttpServletRequest) req;
        resp.setHeader("Access-Control-Allow-Origin",  "*");
        resp.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS,PATCH");
        resp.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Client-Id,X-Admin-Id");
        resp.setHeader("Access-Control-Expose-Headers","Content-Disposition");
        if ("OPTIONS".equalsIgnoreCase(hreq.getMethod())) {
            resp.setStatus(HttpServletResponse.SC_OK);
            return;
        }
        chain.doFilter(req, res);
    }
}
