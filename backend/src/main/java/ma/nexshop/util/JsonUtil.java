package ma.nexshop.util;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

public class JsonUtil {

    private static final ObjectMapper mapper = new ObjectMapper()
        .registerModule(new JavaTimeModule())
        .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

    public static void send(HttpServletResponse resp, int status, Object data) throws IOException {
        resp.setStatus(status);
        resp.setContentType("application/json;charset=UTF-8");
        resp.setHeader("Access-Control-Allow-Origin", "*");
        resp.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
        resp.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Client-Id,X-Admin-Id");
        mapper.writeValue(resp.getWriter(), data);
    }

    public static void ok(HttpServletResponse resp, Object data) throws IOException {
        send(resp, 200, Map.of("success", true, "data", data));
    }

    public static void created(HttpServletResponse resp, Object data) throws IOException {
        send(resp, 201, Map.of("success", true, "data", data));
    }

    public static void error(HttpServletResponse resp, int status, String message) throws IOException {
        send(resp, status, Map.of("success", false, "message", message));
    }

    public static void noContent(HttpServletResponse resp) throws IOException {
        resp.setStatus(204);
        resp.setHeader("Access-Control-Allow-Origin", "*");
        resp.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
        resp.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Client-Id,X-Admin-Id");
    }

    public static <T> T readBody(HttpServletRequest req, Class<T> clazz) throws IOException {
        return mapper.readValue(req.getReader(), clazz);
    }

    @SuppressWarnings("unchecked")
    public static Map<String, Object> readBodyAsMap(HttpServletRequest req) throws IOException {
        return mapper.readValue(req.getReader(), HashMap.class);
    }
}
