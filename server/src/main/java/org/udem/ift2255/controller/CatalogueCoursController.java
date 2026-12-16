package org.udem.ift2255.controller;

import io.javalin.http.Context;
import org.udem.ift2255.service.CatalogueCoursService;
import org.udem.ift2255.service.PlanificationException;
import org.udem.ift2255.utils.ResultResponse;
import java.util.Map;

public class CatalogueCoursController {
    private final CatalogueCoursService service;
    public CatalogueCoursController(CatalogueCoursService service) { this.service = service; }
    public void chercherCours(Context ctx) {
        ResultResponse<Map<String,Object>> result = new ResultResponse<>();
        try {
            result.setData(service.chercherCours(ctx.pathParam("code")));
            result.setSuccess(true);
            ctx.status(200).json(result);
        } catch (PlanificationException e) {
            result.setSuccess(false);
            result.setMessage(e.getMessage());
            ctx.status(e.status()).json(result);
        }
    }
}
