package ma.nexshop.presentation.api;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import ma.nexshop.service.NexShopService;
import ma.nexshop.util.JsonUtil;
import java.io.IOException;

@WebServlet("/api/clients/*")
public class ClientApiServlet extends HttpServlet {
    private final NexShopService service = new NexShopService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        JsonUtil.ok(resp, service.getAllClients().stream().peek(c -> c.setPassword(null)).toList());
    }
}
